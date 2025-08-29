# 微信链接纯净化 (WeChat Link Purifier)

<div align="center">

![Extension Icon](images/icon-128.png)

**一个轻量级的浏览器扩展，专门用于清理微信分享链接中的追踪参数和重定向包装，让你的链接更简洁、更安全。**

[![Version](https://img.shields.io/badge/version-0.4.0-blue.svg)](https://github.com/Ludan-daye/WeChat-link-purification)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)
[![Chrome Web Store](https://img.shields.io/badge/Chrome%20Web%20Store-Coming%20Soon-orange.svg)](#)

[功能特性](#功能特性) • [安装方法](#安装方法) • [使用说明](#使用说明) • [配置选项](#配置选项) • [隐私政策](#隐私政策)

</div>

## 📖 背景与动机

微信分享的链接往往包含大量追踪参数和重定向包装，这些不仅会：

- 🔗 **链接冗长**：让URL变得难读难分享
- 🔒 **隐私泄露**：追踪参数可能暴露用户行为轨迹  
- 🚫 **访问受限**：某些环境下无法正常打开
- 📚 **污染收藏**：保存的书签包含无用参数

**示例对比：**

```
❌ 处理前：
https://mp.weixin.qq.com/s?__biz=MzU1ODI1&mid=123&idx=1&sn=abc&scene=1&clicktime=1693123456&from=timeline&wx_header=1

✅ 处理后：  
https://mp.weixin.qq.com/s?__biz=MzU1ODI1&mid=123&idx=1&sn=abc
```

## ✨ 功能特性

### 🚀 核心功能

#### 自动净化 & 跳转
- **参数清理**：自动移除 `scene`、`clicktime`、`from` 等30+追踪参数
- **外壳解包**：识别并解包 `weixin110.qq.com`、`mp.weixin.qq.com` 重定向外壳
- **智能跳转**：自动跳转到净化后的链接，无感知净化体验

#### 安全保护
- **参数保护**：智能保护业务必需参数（`__biz`、`mid`、`token` 等）
- **环路检测**：防止无限跳转循环
- **协议验证**：禁止危险协议跳转
- **白名单机制**：支持域名白名单，跳过指定网站

### ⚙️ 配置功能

![Settings Page](images/settings-page.png)

#### 选项页面
- **自定义规则**：添加自定义移除参数
- **域名管理**：白名单/黑名单域名配置  
- **高级设置**：调试模式、自动跳转开关
- **设置同步**：支持导入/导出配置

#### 右键菜单
- **链接净化**：右键任意链接复制纯净版本
- **页面净化**：右键页面空白处复制当前页纯净链接
- **通知提醒**：复制成功后显示通知

![Context Menu](images/context-menu.png)

### 🛡️ 隐私安全

- **本地处理**：所有净化逻辑在本地执行，不上传任何数据
- **最小权限**：仅申请必需权限，无多余权限请求  
- **开源透明**：代码完全开源，接受社区审查
- **零收集**：不收集任何用户信息或使用统计

## 📥 安装方法

### Chrome Web Store（推荐）
> 🚧 即将上架 Chrome Web Store

### 手动安装（开发版）

1. **下载扩展**
   ```bash
   git clone https://github.com/Ludan-daye/WeChat-link-purification.git
   cd WeChat-link-purification
   ```

2. **加载到浏览器**
   - 打开 Chrome 扩展管理页面：`chrome://extensions/`
   - 启用"开发者模式"
   - 点击"加载已解压的扩展程序"
   - 选择项目中的 `src` 文件夹

3. **验证安装**
   - 扩展图标出现在工具栏
   - 访问任意微信链接测试净化效果

![Installation](images/installation.gif)

### 支持平台

| 浏览器 | 支持状态 | 备注 |
|--------|----------|------|
| **Chrome** | ✅ 完全支持 | 推荐使用 |
| **Edge** | ✅ 完全支持 | Chromium 内核 |
| **Firefox** | 🔄 计划支持 | 适配中 |
| **Safari** | 🔄 计划支持 | iOS/macOS |

## 🎯 使用说明

### 基础使用

扩展安装后**无需任何配置**，微信链接会自动净化：

1. **外壳链接**：自动解包并直达真实URL，不显示中间页面
2. **参数链接**：自动跳转到移除追踪参数后的纯净链接
3. **正常链接**：不影响正常网页浏览

### 高级配置

#### 1. 打开设置页面
- 方法一：右键扩展图标 → "选项"  
- 方法二：扩展管理页面 → 点击"详细信息" → "扩展程序选项"

#### 2. 自定义净化规则
```json
{
  "customRemoveParams": ["your_param", "track_id"],
  "whitelistHosts": ["trusted-site.com", "*.internal.com"],
  "blacklistHosts": ["specific-site.com"]
}
```

#### 3. 右键菜单使用
- **链接上右键**：复制该链接的净化版本
- **页面空白处右键**：复制当前页面净化链接

![Usage Demo](images/usage-demo.gif)

## 📋 配置选项

### 基础设置

| 选项 | 说明 | 默认值 |
|------|------|--------|
| **自动跳转** | 是否自动跳转到净化链接 | `true` |
| **移除微信Hash** | 是否移除 `#wechat_redirect` | `true` |
| **调试模式** | 显示详细净化日志 | `false` |

### 自定义规则

#### 移除参数
默认移除30+常见追踪参数，支持添加自定义参数：

```javascript
// 默认移除参数（部分）
['scene', 'clicktime', 'from', 'enterid', 'ascene', 'chksm', 'exportkey', 'mpshare', 'wx_header', 'share', 'isappinstalled', 'wfr', 'weixin_share_redirect', 'platform', 'pass_ticket', 'forceh5', 'appinstall', 'key', 'uin', 'srcid', 'sharer_sharetime', 'sharer_shareid']
```

#### 保护参数
自动保护业务必需参数，确保网站功能正常：

```javascript
// 保护参数（部分）  
['__biz', 'mid', 'idx', 'sn', 'token', 'access_token', 'id', 'orderId', 'userId', 'sign', 'signature', 'code', 'state', 'utm_source', 'utm_medium', 'utm_campaign']
```

### 域名过滤

#### 白名单模式
```json
{
  "whitelistHosts": [
    "trusted-site.com",
    "*.company.internal"  
  ]
}
```

#### 黑名单模式  
```json
{
  "blacklistHosts": [
    "specific-wechat-domain.com",
    "*.tracking-site.com"
  ]
}
```

## 🔧 技术架构

### 扩展结构

```
src/
├── manifest.json          # 扩展配置文件
├── background.js           # 后台服务脚本 (DNR规则管理)
├── content.js              # 内容脚本 (页面URL净化)  
├── constants.js            # 规则常量定义
├── utils.js                # 工具函数库
├── options.html            # 设置页面界面
├── options.js              # 设置页面逻辑
└── rules/
    └── defaults.json       # 默认规则库
```

### 核心技术

- **Manifest V3**：使用最新扩展标准，更安全更高效
- **declarativeNetRequest**：声明式网络请求拦截，性能优越
- **Content Scripts**：`document_start` 执行，无感知净化
- **Chrome Storage API**：设置同步与持久化存储

### 净化流程

```mermaid
graph TB
    A[用户访问链接] --> B{检查域名过滤}
    B -->|白名单| C[跳过处理]
    B -->|黑名单/无限制| D{检查链接类型}
    D -->|外壳重定向| E[解包真实URL]
    D -->|普通链接| F[参数净化]
    E --> G{安全检查}
    F --> G
    G -->|通过| H[自动跳转]
    G -->|失败| I[降级处理]
    H --> J[用户到达净化链接]
    I --> J
```

## 📊 性能特性

- **⚡ 极速净化**：`document_start` 执行，用户几乎无感知
- **🔄 环路保护**：sessionStorage 标记机制，防止循环跳转  
- **💾 内存友好**：规则缓存与智能清理，低内存占用
- **🛡️ 安全优先**：多重验证机制，确保跳转安全性

## 🧪 测试用例

### 基础净化测试

```javascript
// 测试用例 1: 基础参数净化
输入: "https://example.com/page?a=1&scene=2&from=timeline"
期望: "https://example.com/page?a=1"

// 测试用例 2: 外壳解包  
输入: "https://weixin110.qq.com/mp/redirect?url=https%3A%2F%2Fexample.com%2F"
期望: "https://example.com/"

// 测试用例 3: 参数保护
输入: "https://mp.weixin.qq.com/s?__biz=test&mid=123&scene=1"  
期望: "https://mp.weixin.qq.com/s?__biz=test&mid=123"
```

更多测试用例见 [test/cases.md](test/cases.md)

## 🤝 贡献指南

我们欢迎各种形式的贡献！

### 参与方式

- 🐛 **报告Bug**：[提交Issue](https://github.com/Ludan-daye/WeChat-link-purification/issues)
- 💡 **功能建议**：[功能请求](https://github.com/Ludan-daye/WeChat-link-purification/issues/new?template=feature_request.md)
- 🔧 **代码贡献**：[提交PR](https://github.com/Ludan-daye/WeChat-link-purification/pulls)
- 📖 **文档改进**：完善README、添加示例

### 开发流程

1. **Fork 项目**
   ```bash
   git clone https://github.com/your-username/WeChat-link-purification.git
   ```

2. **创建分支**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **开发测试**
   ```bash
   # 在 Chrome 中加载 src/ 目录进行测试
   ```

4. **提交PR**
   ```bash
   git commit -m "feat: add your feature"
   git push origin feature/your-feature-name
   ```

详见 [CONTRIBUTING.md](CONTRIBUTING.md)

## 📚 文档目录

- [架构设计文档](docs/architecture.md) - 技术架构详解
- [规则库说明](docs/rules.md) - 净化规则详细说明  
- [API文档](docs/api.md) - 扩展API接口说明
- [测试指南](test/cases.md) - 完整测试用例集
- [更新日志](CHANGELOG.md) - 版本更新记录

## ❓ 常见问题

<details>
<summary><strong>Q: 扩展会影响网页正常功能吗？</strong></summary>

A: 不会。扩展内置了参数保护机制，会自动识别并保护业务必需参数（如订单ID、认证token等），确保网站功能正常。
</details>

<details>
<summary><strong>Q: 如何添加自定义净化规则？</strong></summary>

A: 在设置页面的"自定义移除参数"中添加，支持批量添加，每行一个参数名。
</details>

<details>
<summary><strong>Q: 可以禁用某些网站的净化吗？</strong></summary>

A: 可以。在设置页面添加域名到白名单，支持通配符（如 `*.example.com`）。
</details>

<details>
<summary><strong>Q: 扩展是否收集用户数据？</strong></summary>

A: 绝对不收集。所有净化逻辑在本地执行，不向任何服务器发送数据。代码完全开源可审查。
</details>

## 📄 许可证

本项目采用 [MIT 许可证](LICENSE)。

```
MIT License

Copyright (c) 2024 WeChat Link Purifier

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction...
```

## 🙏 致谢

- 感谢所有贡献者和用户的支持
- 特别感谢开源社区的建议和反馈
- 图标设计灵感来源于现代简约设计理念

## 📞 联系方式

- **GitHub Issues**: [问题反馈](https://github.com/Ludan-daye/WeChat-link-purification/issues)
- **讨论区**: [GitHub Discussions](https://github.com/Ludan-daye/WeChat-link-purification/discussions)
- **邮箱**: [project-email@example.com](mailto:project-email@example.com)

---

<div align="center">

**如果这个项目对你有帮助，请考虑给个 ⭐ Star 支持一下！**

[⬆ 回到顶部](#微信链接纯净化-wechat-link-purifier)

</div>