// 微信链接净化内容脚本
// 在页面加载的最早时机（document_start）执行链接净化

(function() {
  'use strict';

  // 确保只在主框架执行，避免在 iframe 中重复处理
  if (!WeChatCleanUtils.isMainFrame()) {
    return;
  }

  // 获取用户设置
  let userSettings = null;
  
  async function getUserSettings() {
    if (!userSettings) {
      try {
        const response = await chrome.runtime.sendMessage({ action: 'getSettings' });
        userSettings = response?.settings || {};
      } catch (error) {
        console.warn('Failed to get user settings, using defaults:', error);
        userSettings = {};
      }
    }
    return userSettings;
  }

  // 检查域名是否在白名单中
  function isInWhitelist(hostname, settings) {
    if (!settings.whitelistHosts || settings.whitelistHosts.length === 0) {
      return false;
    }
    
    return settings.whitelistHosts.some(pattern => {
      if (pattern.startsWith('*.')) {
        const domain = pattern.slice(2);
        return hostname === domain || hostname.endsWith('.' + domain);
      }
      return hostname === pattern;
    });
  }

  // 检查域名是否在黑名单中（如果黑名单不为空，只处理黑名单中的域名）
  function isInBlacklist(hostname, settings) {
    if (!settings.blacklistHosts || settings.blacklistHosts.length === 0) {
      return true; // 黑名单为空时，处理所有域名
    }
    
    return settings.blacklistHosts.some(pattern => {
      if (pattern.startsWith('*.')) {
        const domain = pattern.slice(2);
        return hostname === domain || hostname.endsWith('.' + domain);
      }
      return hostname === pattern;
    });
  }

  // 跳转环路保护
  function getRedirectKey(sourceUrl, targetUrl) {
    return `redirect_${btoa(sourceUrl).slice(0, 10)}_${btoa(targetUrl).slice(0, 10)}`;
  }

  function setRedirectMark(sourceUrl, targetUrl) {
    try {
      const key = getRedirectKey(sourceUrl, targetUrl);
      const data = {
        source: sourceUrl,
        target: targetUrl,
        timestamp: Date.now()
      };
      sessionStorage.setItem(key, JSON.stringify(data));
    } catch (error) {
      // 忽略 sessionStorage 错误
    }
  }

  function checkRedirectLoop(targetUrl) {
    try {
      // 检查当前 URL 是否是某次跳转的目标，且时间未过期
      for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key && key.startsWith('redirect_')) {
          const data = JSON.parse(sessionStorage.getItem(key));
          if (data.target === targetUrl && (Date.now() - data.timestamp) < 300000) { // 5分钟
            return true; // 检测到环路
          }
          // 清理过期记录
          if (Date.now() - data.timestamp > 300000) {
            sessionStorage.removeItem(key);
          }
        }
      }
    } catch (error) {
      // 忽略 sessionStorage 错误
    }
    return false;
  }

  // 安全性检查
  function isSafeToRedirect(url) {
    if (!url || typeof url !== 'string') return false;
    
    try {
      const parsedURL = new URL(url);
      
      // 禁止跳转的协议
      const forbiddenProtocols = ['chrome:', 'chrome-extension:', 'about:', 'file:', 'data:', 'javascript:'];
      if (forbiddenProtocols.some(protocol => parsedURL.protocol.startsWith(protocol))) {
        return false;
      }
      
      // 检查URL长度
      if (url.length > 8192) {
        return false;
      }
      
      // 只允许 http/https
      if (!['http:', 'https:'].includes(parsedURL.protocol)) {
        return false;
      }
      
      return true;
      
    } catch (error) {
      return false;
    }
  }

  // 主处理函数
  async function processCurrentURL() {
    const settings = await getUserSettings();
    const currentURL = window.location.href;
    
    // 基础安全检查
    if (!isSafeToRedirect(currentURL)) {
      return;
    }

    if (!WeChatCleanUtils.isValidURLLength(currentURL)) {
      if (settings.enableDebugMode) {
        WeChatCleanUtils.log('URL length invalid, skipping');
      }
      return;
    }

    // 解析当前 URL
    const url = WeChatCleanUtils.parseURL(currentURL);
    if (!url) {
      if (settings.enableDebugMode) {
        WeChatCleanUtils.log('Failed to parse current URL');
      }
      return;
    }

    // 检查白名单
    if (isInWhitelist(url.hostname, settings)) {
      if (settings.enableDebugMode) {
        WeChatCleanUtils.log('URL is in whitelist, skipping:', url.hostname);
      }
      return;
    }

    // 检查黑名单
    if (!isInBlacklist(url.hostname, settings)) {
      if (settings.enableDebugMode) {
        WeChatCleanUtils.log('URL is not in blacklist, skipping:', url.hostname);
      }
      return;
    }

    if (settings.enableDebugMode) {
      WeChatCleanUtils.log('Processing URL:', currentURL);
    }

    // 检查是否为重定向外壳页面 - 优先处理，必跳
    const isShell = WeChatCleanUtils.isRedirectShell(url.hostname) && 
                    WeChatCleanUtils.isRedirectPath(url.pathname);

    if (isShell) {
      if (settings.enableDebugMode) {
        WeChatCleanUtils.log('Detected redirect shell page');
      }
      
      // 尝试提取真实链接
      const realURL = WeChatCleanUtils.extractRealURL(url.searchParams);
      
      if (realURL && realURL !== currentURL && isSafeToRedirect(realURL)) {
        // 检查环路保护
        if (checkRedirectLoop(realURL)) {
          if (settings.enableDebugMode) {
            WeChatCleanUtils.log('Redirect loop detected, skipping');
          }
          return;
        }

        if (settings.autoRedirect) {
          if (settings.enableDebugMode) {
            WeChatCleanUtils.log('Auto-redirecting to real URL:', realURL);
          }
          
          // 设置环路保护标记
          setRedirectMark(currentURL, realURL);
          
          // 净化真实链接再跳转（必跳）
          const cleanedRealURL = WeChatCleanUtils.cleanURL(realURL);
          window.location.replace(cleanedRealURL);
          return;
        } else {
          // autoRedirect=false 时，使用原逻辑
          const cleanedRealURL = WeChatCleanUtils.cleanURL(realURL);
          WeChatCleanUtils.redirect(cleanedRealURL);
          return;
        }
      } else if (settings.enableDebugMode) {
        WeChatCleanUtils.log('No valid real URL found in shell page');
      }
    }

    // 普通链接处理
    const cleanedURL = WeChatCleanUtils.cleanURL(currentURL);
    
    if (cleanedURL !== currentURL) {
      if (settings.enableDebugMode) {
        WeChatCleanUtils.log('URL can be cleaned:', {
          original: currentURL,
          cleaned: cleanedURL
        });
      }

      // 检查是否只移除了可移除参数和hash
      if (settings.autoRedirect && isSafeToRedirect(cleanedURL) && isOnlyRemovableParamsChanged(currentURL, cleanedURL, settings)) {
        // 检查环路保护
        if (checkRedirectLoop(cleanedURL)) {
          if (settings.enableDebugMode) {
            WeChatCleanUtils.log('Redirect loop detected for cleaned URL, using replaceState');
          }
          WeChatCleanUtils.updateHistory(cleanedURL);
          return;
        }

        if (settings.enableDebugMode) {
          WeChatCleanUtils.log('Auto-redirecting to cleaned URL');
        }
        
        // 设置环路保护标记
        setRedirectMark(currentURL, cleanedURL);
        
        // 自动跳转到净化后的URL（真正的302跳转）
        window.location.replace(cleanedURL);
        return;
      } else {
        // autoRedirect=false 或不安全时，使用 replaceState 
        if (settings.enableDebugMode) {
          WeChatCleanUtils.log('Using replaceState for URL update');
        }
        WeChatCleanUtils.updateHistory(cleanedURL);
      }
    } else if (settings.enableDebugMode) {
      WeChatCleanUtils.log('URL is already clean, no changes needed');
    }
  }

  // 检查是否只移除了可移除的参数
  function isOnlyRemovableParamsChanged(originalURL, cleanedURL, settings) {
    try {
      const originalParsed = new URL(originalURL);
      const cleanedParsed = new URL(cleanedURL);
      
      // hostname 和 pathname 必须相同
      if (originalParsed.hostname !== cleanedParsed.hostname || 
          originalParsed.pathname !== cleanedParsed.pathname) {
        return false;
      }
      
      // 检查参数变化
      const constants = window.WECHAT_CLEAN_CONSTANTS || WECHAT_CLEAN_CONSTANTS;
      const allRemoveParams = [
        ...(constants?.REMOVE_PARAMS || []),
        ...(settings.customRemoveParams || [])
      ].map(p => p.toLowerCase());
      
      for (const [key, value] of originalParsed.searchParams) {
        if (!cleanedParsed.searchParams.has(key)) {
          // 参数被移除，检查是否在允许移除的列表中
          if (!allRemoveParams.includes(key.toLowerCase())) {
            return false; // 移除了不应该移除的参数
          }
        }
      }
      
      // 检查hash变化
      if (originalParsed.hash !== cleanedParsed.hash) {
        const removeHashes = constants?.REMOVE_HASH || ['#wechat_redirect'];
        if (!settings.stripWechatHash || !removeHashes.includes(originalParsed.hash)) {
          return false; // 移除了不应该移除的hash
        }
      }
      
      return true;
    } catch (error) {
      return false;
    }
  }

  // 启动处理
  processCurrentURL();

  // 监听页面中的动态链接变化（可选功能）
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
      initializeLinkCleaner();
    });
  } else {
    initializeLinkCleaner();
  }

  function initializeLinkCleaner() {
    // 清理页面中现有的链接（可选，避免影响页面性能）
    const enableLinkCleaning = false; // 设为 true 启用页面内链接清理
    
    if (enableLinkCleaning) {
      cleanPageLinks();
      
      // 监听新增链接
      const observer = new MutationObserver(function(mutations) {
        mutations.forEach(function(mutation) {
          if (mutation.type === 'childList') {
            mutation.addedNodes.forEach(function(node) {
              if (node.nodeType === Node.ELEMENT_NODE) {
                cleanNodeLinks(node);
              }
            });
          }
        });
      });
      
      observer.observe(document.body, {
        childList: true,
        subtree: true
      });
    }
  }

  function cleanPageLinks() {
    const links = document.querySelectorAll('a[href]');
    links.forEach(cleanLinkElement);
  }

  function cleanNodeLinks(node) {
    if (node.tagName === 'A' && node.href) {
      cleanLinkElement(node);
    } else {
      const links = node.querySelectorAll && node.querySelectorAll('a[href]');
      if (links) {
        links.forEach(cleanLinkElement);
      }
    }
  }

  function cleanLinkElement(link) {
    try {
      const originalHref = link.href;
      const cleanedHref = WeChatCleanUtils.cleanURL(originalHref);
      
      if (cleanedHref !== originalHref) {
        link.href = cleanedHref;
        WeChatCleanUtils.log('Link cleaned:', {
          original: originalHref,
          cleaned: cleanedHref
        });
      }
    } catch (error) {
      WeChatCleanUtils.log('Failed to clean link:', error);
    }
  }

  // 处理前进/后退按钮
  window.addEventListener('popstate', function(event) {
    WeChatCleanUtils.log('Popstate event detected');
    
    // 延迟处理，确保 URL 已更新
    setTimeout(() => {
      const newURL = window.location.href;
      const cleanedURL = WeChatCleanUtils.cleanURL(newURL);
      
      if (cleanedURL !== newURL) {
        WeChatCleanUtils.log('Cleaning URL after navigation:', {
          original: newURL,
          cleaned: cleanedURL
        });
        WeChatCleanUtils.updateHistory(cleanedURL);
      }
    }, 50);
  });

  // 监听 hashchange 事件
  window.addEventListener('hashchange', function(event) {
    const newURL = window.location.href;
    const cleanedURL = WeChatCleanUtils.cleanURL(newURL);
    
    if (cleanedURL !== newURL) {
      WeChatCleanUtils.log('Cleaning URL after hash change:', {
        original: newURL,
        cleaned: cleanedURL
      });
      WeChatCleanUtils.updateHistory(cleanedURL);
    }
  });

  WeChatCleanUtils.log('Content script initialization completed');

})();