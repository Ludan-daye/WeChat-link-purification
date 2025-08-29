// 微信链接纯净化 - 选项页脚本

class OptionsManager {
  constructor() {
    this.settings = null;
    this.defaultSettings = {
      version: 1,
      customRemoveParams: [],
      whitelistHosts: [],
      blacklistHosts: [],
      stripWechatHash: true,
      enableDebugMode: false,
      processPageLinks: false,
      autoRedirect: true
    };
    
    this.init();
  }
  
  async init() {
    await this.loadSettings();
    this.setupEventListeners();
    this.renderSettings();
    this.loadVersionInfo();
  }
  
  // 加载设置
  async loadSettings() {
    try {
      const result = await chrome.storage.sync.get('settings');
      this.settings = { ...this.defaultSettings, ...result.settings };
      console.log('Loaded settings:', this.settings);
    } catch (error) {
      console.error('Failed to load settings:', error);
      this.settings = { ...this.defaultSettings };
    }
  }
  
  // 保存设置
  async saveSettings() {
    try {
      await chrome.storage.sync.set({ settings: this.settings });
      this.showStatus('设置已保存！', 'success');
      console.log('Settings saved:', this.settings);
      
      // 通知后台脚本设置已更新
      chrome.runtime.sendMessage({ action: 'settingsUpdated', settings: this.settings });
    } catch (error) {
      console.error('Failed to save settings:', error);
      this.showStatus('保存设置失败: ' + error.message, 'error');
    }
  }
  
  // 渲染设置到UI
  renderSettings() {
    // 渲染自定义移除参数
    this.renderTagInput('customRemoveParams', this.settings.customRemoveParams);
    
    // 渲染白名单域名
    this.renderTagInput('whitelistHosts', this.settings.whitelistHosts);
    
    // 渲染黑名单域名
    this.renderTagInput('blacklistHosts', this.settings.blacklistHosts);
    
    // 渲染复选框
    document.getElementById('stripWechatHash').checked = this.settings.stripWechatHash;
    document.getElementById('enableDebugMode').checked = this.settings.enableDebugMode;
    document.getElementById('processPageLinks').checked = this.settings.processPageLinks;
    
    // autoRedirect 暂不暴露UI，直接在设置中管理
  }
  
  // 从UI收集设置
  collectSettings() {
    this.settings.customRemoveParams = this.getTagInputValues('customRemoveParams');
    this.settings.whitelistHosts = this.getTagInputValues('whitelistHosts');
    this.settings.blacklistHosts = this.getTagInputValues('blacklistHosts');
    this.settings.stripWechatHash = document.getElementById('stripWechatHash').checked;
    this.settings.enableDebugMode = document.getElementById('enableDebugMode').checked;
    this.settings.processPageLinks = document.getElementById('processPageLinks').checked;
    
    // autoRedirect 保持现有值，不从UI收集
  }
  
  // 渲染标签输入组件
  renderTagInput(containerId, values) {
    const container = document.getElementById(containerId);
    const input = container.querySelector('input');
    
    // 清除现有标签
    const existingTags = container.querySelectorAll('.tag');
    existingTags.forEach(tag => tag.remove());
    
    // 添加标签
    values.forEach(value => {
      this.addTag(container, value);
    });
  }
  
  // 获取标签输入组件的值
  getTagInputValues(containerId) {
    const container = document.getElementById(containerId);
    const tags = container.querySelectorAll('.tag');
    return Array.from(tags).map(tag => tag.textContent.replace('×', '').trim());
  }
  
  // 添加标签
  addTag(container, value) {
    if (!value || value.trim() === '') return;
    
    const tag = document.createElement('div');
    tag.className = 'tag';
    tag.innerHTML = `
      ${value}
      <span class="remove">×</span>
    `;
    
    tag.querySelector('.remove').addEventListener('click', () => {
      tag.remove();
    });
    
    const input = container.querySelector('input');
    container.insertBefore(tag, input);
  }
  
  // 设置事件监听器
  setupEventListeners() {
    // 保存按钮
    document.getElementById('saveBtn').addEventListener('click', () => {
      this.collectSettings();
      this.saveSettings();
    });
    
    // 取消按钮
    document.getElementById('cancelBtn').addEventListener('click', () => {
      this.renderSettings();
      this.showStatus('已取消更改', 'success');
    });
    
    // 重置按钮
    document.getElementById('resetBtn').addEventListener('click', () => {
      if (confirm('确定要恢复默认设置吗？这将清除所有自定义配置。')) {
        this.settings = { ...this.defaultSettings };
        this.renderSettings();
        this.showStatus('已恢复默认设置，请点击保存生效', 'success');
      }
    });
    
    // 导出按钮
    document.getElementById('exportBtn').addEventListener('click', () => {
      this.exportSettings();
    });
    
    // 导入按钮
    document.getElementById('importBtn').addEventListener('click', () => {
      document.getElementById('fileInput').click();
    });
    
    // 文件输入
    document.getElementById('fileInput').addEventListener('change', (e) => {
      if (e.target.files.length > 0) {
        this.importSettings(e.target.files[0]);
      }
    });
    
    // 标签输入框事件
    this.setupTagInputs();
  }
  
  // 设置标签输入框事件
  setupTagInputs() {
    const tagInputs = document.querySelectorAll('.tag-input input');
    
    tagInputs.forEach(input => {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const value = input.value.trim();
          if (value) {
            this.addTag(input.parentNode, value);
            input.value = '';
          }
        }
      });
      
      input.addEventListener('blur', () => {
        const value = input.value.trim();
        if (value) {
          this.addTag(input.parentNode, value);
          input.value = '';
        }
      });
    });
  }
  
  // 导出设置
  exportSettings() {
    this.collectSettings();
    
    const dataStr = JSON.stringify(this.settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    
    const now = new Date();
    const timestamp = now.toISOString().slice(0, 19).replace(/:/g, '-');
    const filename = `wechat-clean-settings-${timestamp}.json`;
    
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    
    URL.revokeObjectURL(url);
    this.showStatus('设置已导出到文件', 'success');
  }
  
  // 导入设置
  async importSettings(file) {
    try {
      const text = await file.text();
      const importedSettings = JSON.parse(text);
      
      // 验证导入的设置
      const validSettings = this.validateSettings(importedSettings);
      if (!validSettings) {
        this.showStatus('导入的设置文件格式不正确', 'error');
        return;
      }
      
      this.settings = { ...this.defaultSettings, ...validSettings };
      this.renderSettings();
      this.showStatus('设置已导入，请点击保存生效', 'success');
      
    } catch (error) {
      console.error('Import failed:', error);
      this.showStatus('导入设置失败: ' + error.message, 'error');
    }
  }
  
  // 验证设置
  validateSettings(settings) {
    if (!settings || typeof settings !== 'object') return null;
    
    const validated = {};
    
    // 验证各个字段
    if (Array.isArray(settings.customRemoveParams)) {
      validated.customRemoveParams = settings.customRemoveParams.filter(p => typeof p === 'string');
    }
    
    if (Array.isArray(settings.whitelistHosts)) {
      validated.whitelistHosts = settings.whitelistHosts.filter(h => typeof h === 'string');
    }
    
    if (Array.isArray(settings.blacklistHosts)) {
      validated.blacklistHosts = settings.blacklistHosts.filter(h => typeof h === 'string');
    }
    
    if (typeof settings.stripWechatHash === 'boolean') {
      validated.stripWechatHash = settings.stripWechatHash;
    }
    
    if (typeof settings.enableDebugMode === 'boolean') {
      validated.enableDebugMode = settings.enableDebugMode;
    }
    
    if (typeof settings.processPageLinks === 'boolean') {
      validated.processPageLinks = settings.processPageLinks;
    }
    
    validated.version = settings.version || 1;
    
    return validated;
  }
  
  // 显示状态消息
  showStatus(message, type) {
    const statusDiv = document.getElementById('statusMessage');
    statusDiv.textContent = message;
    statusDiv.className = `status-message status-${type}`;
    statusDiv.style.display = 'block';
    
    setTimeout(() => {
      statusDiv.style.display = 'none';
    }, 3000);
  }
  
  // 加载版本信息
  async loadVersionInfo() {
    try {
      // 获取扩展版本
      const manifest = chrome.runtime.getManifest();
      document.getElementById('extensionVersion').textContent = manifest.version;
      
      // 获取规则库版本
      const response = await chrome.runtime.sendMessage({ action: 'getRulesVersion' });
      if (response && response.version) {
        document.getElementById('rulesVersion').textContent = response.version;
      } else {
        document.getElementById('rulesVersion').textContent = '未知';
      }
    } catch (error) {
      console.error('Failed to load version info:', error);
      document.getElementById('rulesVersion').textContent = '加载失败';
    }
  }
}

// 页面加载时初始化
document.addEventListener('DOMContentLoaded', () => {
  new OptionsManager();
});