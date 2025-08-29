// 微信链接净化工具函数
const WeChatCleanUtils = {
  
  /**
   * 解析 URL 并返回组件
   * @param {string} urlString - URL 字符串
   * @returns {URL|null} URL 对象或 null
   */
  parseURL(urlString) {
    try {
      return new URL(urlString);
    } catch (error) {
      console.warn('Invalid URL:', urlString, error);
      return null;
    }
  },

  /**
   * 检查域名是否匹配重定向外壳
   * @param {string} hostname - 域名
   * @returns {boolean} 是否为重定向外壳域名
   */
  isRedirectShell(hostname) {
    if (!hostname || typeof hostname !== 'string') return false;
    
    const constants = window.WECHAT_CLEAN_CONSTANTS || WECHAT_CLEAN_CONSTANTS;
    return constants.REDIRECT_SHELLS.some(shell => 
      hostname === shell || hostname.endsWith('.' + shell)
    );
  },

  /**
   * 检查路径是否匹配重定向路径
   * @param {string} pathname - 路径
   * @returns {boolean} 是否为重定向路径
   */
  isRedirectPath(pathname) {
    if (!pathname || typeof pathname !== 'string') return false;
    
    const constants = window.WECHAT_CLEAN_CONSTANTS || WECHAT_CLEAN_CONSTANTS;
    return constants.REDIRECT_PATHS.some(path => pathname.startsWith(path));
  },

  /**
   * 从 URL 参数中提取真实链接
   * @param {URLSearchParams} searchParams - URL 参数对象
   * @returns {string|null} 真实链接或 null
   */
  extractRealURL(searchParams) {
    const constants = window.WECHAT_CLEAN_CONSTANTS || WECHAT_CLEAN_CONSTANTS;
    
    for (const paramName of constants.REAL_URL_PARAMS) {
      const realURL = searchParams.get(paramName);
      if (realURL) {
        try {
          // 解码一次，避免过度解码
          const decoded = decodeURIComponent(realURL);
          // 验证是否为有效的 URL
          const parsedURL = this.parseURL(decoded);
          return parsedURL ? decoded : null;
        } catch (error) {
          console.warn('Failed to decode real URL:', realURL, error);
        }
      }
    }
    return null;
  },

  /**
   * 清理 URL 参数
   * @param {string} urlString - 原始 URL 字符串
   * @returns {string} 清理后的 URL 字符串
   */
  cleanURL(urlString) {
    const url = this.parseURL(urlString);
    if (!url) return urlString;

    const constants = window.WECHAT_CLEAN_CONSTANTS || WECHAT_CLEAN_CONSTANTS;
    let hasChanges = false;

    // 检查是否为重定向外壳
    if (this.isRedirectShell(url.hostname) && this.isRedirectPath(url.pathname)) {
      const realURL = this.extractRealURL(url.searchParams);
      if (realURL) {
        // 递归净化真实链接
        return this.cleanURL(realURL);
      }
    }

    // 清理查询参数
    const cleanParams = new URLSearchParams();
    
    for (const [key, value] of url.searchParams) {
      const shouldRemove = constants.REMOVE_PARAMS.includes(key.toLowerCase());
      const shouldProtect = constants.PROTECT_PARAMS.includes(key.toLowerCase());
      
      if (shouldProtect || !shouldRemove) {
        cleanParams.append(key, value);
      } else {
        hasChanges = true;
      }
    }

    // 清理 hash
    let hash = url.hash;
    for (const removeHash of constants.REMOVE_HASH) {
      if (hash === removeHash) {
        hash = '';
        hasChanges = true;
        break;
      }
    }

    // 如果没有变化，返回原 URL
    if (!hasChanges) {
      return urlString;
    }

    // 构建新 URL
    const cleanURL = new URL(url.origin + url.pathname);
    
    // 添加清理后的参数
    for (const [key, value] of cleanParams) {
      cleanURL.searchParams.append(key, value);
    }
    
    // 添加清理后的 hash
    if (hash) {
      cleanURL.hash = hash;
    }

    return cleanURL.toString();
  },

  /**
   * 检查是否为主框架（避免在 iframe 中执行）
   * @returns {boolean} 是否为主框架
   */
  isMainFrame() {
    return window.top === window;
  },

  /**
   * 安全地更新浏览器历史记录
   * @param {string} newURL - 新的 URL
   * @returns {boolean} 是否成功更新
   */
  updateHistory(newURL) {
    try {
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', newURL);
        return true;
      }
    } catch (error) {
      console.warn('Failed to update history:', error);
    }
    return false;
  },

  /**
   * 安全地重定向到新 URL
   * @param {string} newURL - 新的 URL
   */
  redirect(newURL) {
    try {
      window.location.replace(newURL);
    } catch (error) {
      console.warn('Failed to redirect:', error);
      // 备用方案
      try {
        window.location.href = newURL;
      } catch (fallbackError) {
        console.error('All redirect methods failed:', fallbackError);
      }
    }
  },

  /**
   * 记录调试信息（生产环境可禁用）
   * @param {string} message - 消息
   * @param {...any} args - 额外参数
   */
  log(message, ...args) {
    if (typeof console !== 'undefined' && console.log) {
      console.log(`[WeChat Clean] ${message}`, ...args);
    }
  },

  /**
   * 验证 URL 长度是否合理
   * @param {string} urlString - URL 字符串
   * @returns {boolean} 是否为合理长度
   */
  isValidURLLength(urlString) {
    return typeof urlString === 'string' && urlString.length > 0 && urlString.length < 8192;
  }
};

// 导出到全局作用域
if (typeof window !== 'undefined') {
  window.WeChatCleanUtils = WeChatCleanUtils;
}

// CommonJS 导出（用于后台脚本）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = WeChatCleanUtils;
}