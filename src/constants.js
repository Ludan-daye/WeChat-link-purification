// 微信链接净化规则常量
const WECHAT_CLEAN_CONSTANTS = {
  // 规则库版本
  version: '2025.08.29',
  lastUpdated: '2025-08-29',
  changelog: '初始版本：基础追踪参数移除规则',
  // 默认移除的微信追踪参数
  REMOVE_PARAMS: [
    'scene',
    'clicktime', 
    'enterid',
    'ascene',
    'chksm',
    'exportkey',
    'mpshare',
    'wx_header',
    'share',
    'from',
    'isappinstalled',
    'wfr',
    'weixin_share_redirect',
    'platform',
    'pass_ticket',
    'forceh5',
    'appinstall',
    'key',
    'uin',
    'srcid',
    'sharer_sharetime',
    'sharer_shareid'
  ],

  // 需要保护的参数（不应被移除）
  PROTECT_PARAMS: [
    // 公众号文章必需参数
    '__biz',
    'mid', 
    'idx',
    'sn',
    
    // 身份认证参数
    'token',
    'access_token',
    'refresh_token',
    'session',
    'sessionid',
    'auth',
    'ticket',
    
    // 业务功能参数
    'id',
    'pid', 
    'orderId',
    'userId',
    'page',
    'limit',
    'offset',
    
    // 安全相关参数
    'sign',
    'signature',
    'hash',
    'checksum',
    'nonce',
    'timestamp',
    
    // SAML/OAuth 参数
    'SAMLResponse',
    'SAMLRequest', 
    'code',
    'state',
    'client_id',
    
    // UTM 参数（默认保留）
    'utm_source',
    'utm_medium', 
    'utm_campaign',
    'utm_term',
    'utm_content'
  ],

  // 需要移除的 hash 标识符
  REMOVE_HASH: [
    '#wechat_redirect'
  ],

  // 外壳重定向域名
  REDIRECT_SHELLS: [
    'weixin110.qq.com',
    'security.wechat.com'
  ],

  // 外壳重定向路径
  REDIRECT_PATHS: [
    '/mp/redirect',
    '/mp/waerrpage',
    '/security/readtemplate'
  ],

  // 真实链接参数名
  REAL_URL_PARAMS: [
    'url',
    'target', 
    'redirect'
  ]
};

// 导出到全局作用域供其他脚本使用
if (typeof window !== 'undefined') {
  window.WECHAT_CLEAN_CONSTANTS = WECHAT_CLEAN_CONSTANTS;
}

// Service Worker 环境
if (typeof self !== 'undefined') {
  self.WECHAT_CLEAN_CONSTANTS = WECHAT_CLEAN_CONSTANTS;
}

// CommonJS 导出（用于后台脚本）
if (typeof module !== 'undefined' && module.exports) {
  module.exports = WECHAT_CLEAN_CONSTANTS;
}