// 微信链接净化后台脚本
// 负责注册 declarativeNetRequest 动态规则

// 常量加载
let CONSTANTS = null;

// 加载常量
try {
  // Service Worker 中直接使用相对路径加载
  importScripts('constants.js');
  CONSTANTS = self.WECHAT_CLEAN_CONSTANTS || null;
} catch (error) {
  console.error('Failed to load constants, using fallback:', error);
  // 备用常量
  CONSTANTS = {
    REMOVE_PARAMS: [
      'scene', 'clicktime', 'enterid', 'ascene', 'chksm', 'exportkey', 
      'mpshare', 'wx_header', 'share', 'from', 'isappinstalled', 'wfr',
      'weixin_share_redirect', 'platform', 'pass_ticket', 'forceh5', 
      'appinstall', 'key', 'uin', 'srcid', 'sharer_sharetime', 'sharer_shareid'
    ]
  };
}

// 规则 ID 定义
const RULE_IDS = {
  REMOVE_PARAMS: 1001
};

// 防抖机制
let updateInProgress = false;
let pendingUpdate = false;

// 创建动态规则
function createDynamicRules() {
  if (!CONSTANTS || !CONSTANTS.REMOVE_PARAMS || CONSTANTS.REMOVE_PARAMS.length === 0) {
    console.log('No remove params found, using empty rules');
    return [];
  }

  // 规则: 移除查询参数
  const removeParamsRule = {
    id: RULE_IDS.REMOVE_PARAMS,
    priority: 1,
    action: {
      type: 'redirect',
      redirect: {
        transform: {
          queryTransform: {
            removeParams: CONSTANTS.REMOVE_PARAMS
          }
        }
      }
    },
    condition: {
      urlFilter: '|http*',
      resourceTypes: ['main_frame', 'sub_frame']
    }
  };

  return [removeParamsRule];
}

// 注册动态规则（弃用，使用updateDynamicRulesFromSettings代替）

// 扩展安装时注册规则
chrome.runtime.onInstalled.addListener(async (details) => {
  console.log('WeChat Clean: Extension installed/updated', details);
  await updateDynamicRulesFromSettings();
});

// 扩展启动时注册规则
chrome.runtime.onStartup.addListener(async () => {
  console.log('WeChat Clean: Extension startup');
  await updateDynamicRulesFromSettings();
});

// 设置管理
let currentSettings = null;

// 获取合并后的设置（默认 + 用户自定义）
async function getMergedSettings() {
  try {
    const result = await chrome.storage.sync.get('settings');
    const userSettings = result.settings || {};
    
    const defaultSettings = {
      version: 1,
      customRemoveParams: [],
      whitelistHosts: [],
      blacklistHosts: [],
      stripWechatHash: true,
      enableDebugMode: false,
      processPageLinks: false,
      autoRedirect: true
    };
    
    currentSettings = { ...defaultSettings, ...userSettings };
    
    // 合并移除参数：默认 + 用户自定义
    const allRemoveParams = [
      ...(CONSTANTS?.REMOVE_PARAMS || []),
      ...currentSettings.customRemoveParams
    ];
    
    // 去重
    currentSettings.mergedRemoveParams = [...new Set(allRemoveParams)];
    
    return currentSettings;
  } catch (error) {
    console.error('Failed to get merged settings:', error);
    return null;
  }
}

// 监听设置变化
chrome.storage.onChanged.addListener(async (changes, namespace) => {
  if (namespace === 'sync' && changes.settings) {
    console.log('Settings changed, updating DNR rules');
    await updateDynamicRulesFromSettings();
  }
});

// 根据设置更新 DNR 规则（带去抖）
async function updateDynamicRulesFromSettings() {
  // 防抖：如果已在更新中，标记为待更新
  if (updateInProgress) {
    pendingUpdate = true;
    return;
  }

  try {
    updateInProgress = true;
    pendingUpdate = false;
    
    const settings = await getMergedSettings();
    if (!settings) return;
    
    // 只清除我们管理的规则ID
    const managedRuleIds = Object.values(RULE_IDS);
    const existingRules = await chrome.declarativeNetRequest.getDynamicRules();
    const toRemove = existingRules.map(r => r.id).filter(id => managedRuleIds.includes(id));
    
    if (toRemove.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({
        removeRuleIds: toRemove
      });
    }

    // 创建新规则
    if (settings.mergedRemoveParams && settings.mergedRemoveParams.length > 0) {
      const removeParamsRule = {
        id: RULE_IDS.REMOVE_PARAMS,
        priority: 1,
        action: {
          type: 'redirect',
          redirect: {
            transform: {
              queryTransform: {
                removeParams: settings.mergedRemoveParams
              }
            }
          }
        },
        condition: {
          urlFilter: '|http*',
          resourceTypes: ['main_frame', 'sub_frame']
        }
      };

      await chrome.declarativeNetRequest.updateDynamicRules({
        addRules: [removeParamsRule]
      });
    }

    console.log('WeChat Clean: DNR rules updated successfully');
    
  } catch (error) {
    console.error('WeChat Clean: Failed to update DNR rules:', error);
  } finally {
    updateInProgress = false;
    
    // 如果更新期间有新的更新请求，执行它
    if (pendingUpdate) {
      setTimeout(() => updateDynamicRulesFromSettings(), 100);
    }
  }
}

// 监听来自其他脚本的消息
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'cleanURL') {
    // URL 清理逻辑
    sendResponse({ success: true });
  }
  
  if (request.action === 'getConstants') {
    sendResponse({ constants: CONSTANTS });
    return false;
  }
  
  if (request.action === 'getSettings') {
    getMergedSettings().then(settings => {
      sendResponse({ settings });
    });
    return true;
  }
  
  if (request.action === 'getRulesVersion') {
    sendResponse({ version: CONSTANTS?.version || '2025.08.29' });
    return false;
  }
  
  if (request.action === 'settingsUpdated') {
    // 选项页通知设置已更新
    console.log('Settings updated from options page');
    updateDynamicRulesFromSettings();
    sendResponse({ success: true });
  }
});

// 右键菜单管理
async function setupContextMenus() {
  try {
    // 清除现有菜单项
    await chrome.contextMenus.removeAll();
    
    // 创建右键菜单项
    chrome.contextMenus.create({
      id: 'copyCleanLink',
      title: '复制纯净链接',
      contexts: ['link'],
      documentUrlPatterns: ['http://*/*', 'https://*/*']
    });
    
    chrome.contextMenus.create({
      id: 'copyCleanCurrentURL',
      title: '复制当前页面纯净链接',
      contexts: ['page'],
      documentUrlPatterns: ['http://*/*', 'https://*/*']
    });
    
    console.log('Context menus created');
    
  } catch (error) {
    console.error('Failed to setup context menus:', error);
  }
}

// 处理右键菜单点击
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  try {
    let urlToClean = '';
    
    if (info.menuItemId === 'copyCleanLink') {
      urlToClean = info.linkUrl;
    } else if (info.menuItemId === 'copyCleanCurrentURL') {
      urlToClean = tab.url;
    }
    
    if (urlToClean) {
      // 使用工具函数净化链接
      const cleanedURL = await cleanURLWithUtils(urlToClean);
      
      // 复制到剪贴板
      await copyToClipboard(cleanedURL);
      
      // 可选：显示通知
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon.png', // 需要添加图标文件
        title: '链接已复制',
        message: '纯净链接已复制到剪贴板'
      });
      
      console.log('Clean URL copied:', cleanedURL);
    }
    
  } catch (error) {
    console.error('Context menu click failed:', error);
  }
});

// URL 净化函数
async function cleanURLWithUtils(urlString) {
  try {
    const settings = await getMergedSettings();
    
    if (!CONSTANTS || !urlString) return urlString;
    
    const url = new URL(urlString);
    
    // 检查白名单
    if (settings.whitelistHosts && settings.whitelistHosts.length > 0) {
      const isWhitelisted = settings.whitelistHosts.some(pattern => {
        if (pattern.startsWith('*.')) {
          const domain = pattern.slice(2);
          return url.hostname === domain || url.hostname.endsWith('.' + domain);
        }
        return url.hostname === pattern;
      });
      
      if (isWhitelisted) return urlString;
    }
    
    // 检查黑名单
    if (settings.blacklistHosts && settings.blacklistHosts.length > 0) {
      const isBlacklisted = settings.blacklistHosts.some(pattern => {
        if (pattern.startsWith('*.')) {
          const domain = pattern.slice(2);
          return url.hostname === domain || url.hostname.endsWith('.' + domain);
        }
        return url.hostname === pattern;
      });
      
      if (!isBlacklisted) return urlString;
    }
    
    // 检查重定向外壳
    const isShell = CONSTANTS.REDIRECT_SHELLS.some(shell => 
      url.hostname === shell || url.hostname.endsWith('.' + shell)
    );
    
    if (isShell) {
      const paths = CONSTANTS.REDIRECT_PATHS || [];
      const isRedirectPath = paths.some(path => url.pathname.startsWith(path));
      
      if (isRedirectPath) {
        // 提取真实链接
        for (const paramName of CONSTANTS.REAL_URL_PARAMS || ['url']) {
          const realURL = url.searchParams.get(paramName);
          if (realURL) {
            try {
              const decoded = decodeURIComponent(realURL);
              return cleanURLWithUtils(decoded); // 递归净化
            } catch (e) {
              console.warn('Failed to decode real URL:', realURL);
            }
          }
        }
      }
    }
    
    // 净化参数
    const cleanParams = new URLSearchParams();
    const allRemoveParams = settings.mergedRemoveParams || CONSTANTS.REMOVE_PARAMS || [];
    
    for (const [key, value] of url.searchParams) {
      const shouldRemove = allRemoveParams.includes(key.toLowerCase());
      const shouldProtect = CONSTANTS.PROTECT_PARAMS?.includes(key.toLowerCase());
      
      if (shouldProtect || !shouldRemove) {
        cleanParams.append(key, value);
      }
    }
    
    // 构建新 URL
    const cleanURL = new URL(url.origin + url.pathname);
    cleanURL.search = cleanParams.toString();
    
    // 处理 hash
    if (url.hash && settings.stripWechatHash) {
      const removeHashes = CONSTANTS.REMOVE_HASH || ['#wechat_redirect'];
      if (!removeHashes.includes(url.hash)) {
        cleanURL.hash = url.hash;
      }
    } else if (url.hash && !settings.stripWechatHash) {
      cleanURL.hash = url.hash;
    }
    
    return cleanURL.toString();
    
  } catch (error) {
    console.error('URL cleaning failed:', error);
    return urlString;
  }
}

// 复制到剪贴板
async function copyToClipboard(text) {
  try {
    // 注入脚本到当前标签页执行复制
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: (textToCopy) => {
        navigator.clipboard.writeText(textToCopy).catch(err => {
          console.error('Clipboard write failed:', err);
        });
      },
      args: [text]
    });
    
  } catch (error) {
    console.error('Copy to clipboard failed:', error);
  }
}

// 初始化
(async () => {
  console.log('WeChat Clean: Background script loaded');
  // 使用设置注册规则
  await updateDynamicRulesFromSettings();
  // 设置右键菜单
  await setupContextMenus();
})();