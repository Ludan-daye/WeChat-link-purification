# 贡献指南

感谢你对微信链接纯净化项目的关注！我们欢迎各种形式的贡献，包括但不限于代码提交、问题报告、功能建议和文档改进。

## 开始之前

请确保你已阅读：
- [README.md](README.md) - 项目概述
- [docs/architecture.md](docs/architecture.md) - 技术架构
- [docs/rules.md](docs/rules.md) - 净化规则说明

## 贡献方式

### 🐛 问题报告

发现 Bug？请通过 GitHub Issues 报告，包含以下信息：

**Bug 报告模板：**
```
**问题描述**
简洁描述发生的问题

**复现步骤**
1. 打开链接：[原始链接]
2. 启用扩展
3. 观察结果

**期望行为**
描述你期望发生的情况

**实际行为**
描述实际发生的情况

**环境信息**
- 浏览器：Chrome/Firefox/Edge + 版本号
- 扩展版本：v1.0.0
- 操作系统：Windows/macOS/Linux

**附加信息**
- 截图（如适用）
- 浏览器开发者工具的错误信息
- 相关的测试链接
```

### 💡 功能建议

有好的想法？请创建 Feature Request，说明：
- 功能的具体需求
- 使用场景和价值
- 可能的实现思路
- 相关的示例或参考

### 🔧 代码贡献

#### 开发环境设置

1. **Fork 和 Clone**
   ```bash
   git clone https://github.com/YOUR_USERNAME/weclean-link.git
   cd weclean-link
   ```

2. **创建开发分支**
   ```bash
   git checkout -b feature/your-feature-name
   # 或
   git checkout -b fix/your-bug-fix
   ```

3. **安装依赖**（待后续开发确定）
   ```bash
   npm install
   # 或你偏好的包管理器
   ```

#### 代码规范

**Commit 规范**
我们采用 [Conventional Commits](https://conventionalcommits.org/) 规范：

```
<类型>[可选 scope]: <描述>

[可选 body]

[可选 footer]
```

**类型说明：**
- `feat:` - 新功能
- `fix:` - Bug 修复  
- `docs:` - 文档更新
- `style:` - 代码格式（不影响功能的变更）
- `refactor:` - 重构代码
- `test:` - 添加或修改测试
- `rules:` - 净化规则变更
- `chore:` - 构建过程或辅助工具的变更

**示例：**
```bash
git commit -m "feat: 添加批量链接净化功能"
git commit -m "fix: 修复公众号链接解析错误"
git commit -m "rules: 新增小程序链接追踪参数"
git commit -m "docs: 更新安装说明"
```

**代码风格**
- 使用 2 空格缩进
- 优先使用 `const`，必要时使用 `let`
- 函数和变量使用驼峰命名
- 文件名使用短横线分隔（kebab-case）
- 详细的代码规范将在后续开发中确定

#### Pull Request 流程

1. **确保测试通过**
   ```bash
   npm test          # 运行单元测试
   npm run lint      # 代码检查
   npm run build     # 构建验证
   ```

2. **更新文档**
   - 如果是新功能，更新相关文档
   - 如果改变了规则，更新 `docs/rules.md`
   - 添加测试用例到 `test/cases.md`

3. **提交 Pull Request**
   - 使用清晰的标题和描述
   - 引用相关的 Issue（如 `Fixes #123`）
   - 说明变更的影响范围

**PR 模板：**
```
## 变更类型
- [ ] Bug 修复
- [ ] 新功能
- [ ] 文档更新
- [ ] 规则变更
- [ ] 重构
- [ ] 其他（请说明）

## 变更描述
描述这个 PR 解决的问题或添加的功能

## 测试说明
- [ ] 已添加/更新相关测试
- [ ] 手动测试通过
- [ ] 所有现有测试仍然通过

## 检查清单
- [ ] 代码遵循项目规范
- [ ] 自测无明显问题
- [ ] 相关文档已更新
- [ ] Commit 消息符合规范

## 相关链接
- 相关 Issue: #
- 相关文档: 
```

### 📋 净化规则贡献

规则变更需要特别谨慎，请遵循以下流程：

#### 新增要移除的参数
1. **提供充分证据**
   - 参数的作用说明（追踪、广告等）
   - 多个真实链接示例
   - 移除后不影响网站功能的验证

2. **提交正反例**
   - 包含该参数的原始链接
   - 净化后的期望结果
   - 功能完整性验证截图

3. **影响范围评估**
   - 可能影响的网站类型
   - 潜在的兼容性问题
   - 是否需要白名单豁免

#### 新增要保护的参数
1. **功能重要性说明**
   - 参数的业务作用
   - 移除后的潜在问题
   - 影响的功能场景

2. **测试验证**
   - 保护前后的对比测试
   - 多种使用场景的验证

#### 规则变更 PR 要求
```
## 规则变更类型
- [ ] 新增移除参数
- [ ] 新增保护参数  
- [ ] 修改现有规则
- [ ] 新增域名规则

## 变更原因
详细说明为什么需要这个变更

## 影响分析
- 影响的网站类型：
- 可能的副作用：
- 建议的缓解措施：

## 测试证据
- [ ] 原始链接示例（至少 3 个）
- [ ] 净化结果验证
- [ ] 功能完整性测试
- [ ] 截图或录屏证明

## 测试用例
请添加相应的测试用例到 `test/cases.md`
```

## 开发指导

### 项目结构（规划中）
```
src/
├── manifest.json       # 扩展配置
├── background/         # 后台脚本
├── content/           # 内容脚本  
├── popup/             # 弹窗页面
├── options/           # 选项页面
├── rules/             # 规则引擎
└── utils/             # 工具函数
```

### 关键模块开发

#### 规则引擎
- 所有规则变更必须向后兼容
- 新规则应该有对应的单元测试
- 规则应该支持用户自定义

#### URL 处理
- 确保 URL 编码/解码正确
- 处理边界情况（空参数、特殊字符等）
- 保持性能优化

#### 平台兼容
- 优先支持 Chrome MV3
- 保持 Firefox 兼容性
- 考虑移动端限制

## 社区准则

### 行为准则
- **友善互助**：尊重不同观点，耐心帮助新手
- **建设性讨论**：专注于技术问题，避免无意义争论
- **开源精神**：分享知识，共同改进项目

### Issue/PR 标签
- `bug` - Bug 报告
- `enhancement` - 功能增强
- `rules` - 规则相关
- `documentation` - 文档相关
- `help wanted` - 需要帮助
- `good first issue` - 适合新手
- `priority:high/medium/low` - 优先级

### 发布流程
1. **功能开发** → `develop` 分支
2. **测试验证** → 创建 Release PR
3. **代码审查** → 合并到 `main`
4. **版本发布** → 创建 Git Tag
5. **商店发布** → 提交到浏览器商店

## 获得帮助

### 联系方式
- **GitHub Issues** - 官方问题追踪
- **Discussions** - 社区讨论
- **Pull Request Reviews** - 代码审查反馈

### 开发资源
- [Chrome Extension Documentation](https://developer.chrome.com/docs/extensions/)
- [Firefox Extension Documentation](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons)
- [Manifest V3 Migration Guide](https://developer.chrome.com/docs/extensions/migrating/)

## 致谢

感谢所有贡献者的付出！你的贡献让这个项目变得更好。

### 贡献者列表
我们会在项目中维护贡献者列表，感谢每一位参与者：
- 代码贡献者
- 文档编写者
- 规则维护者
- 测试参与者
- 问题报告者

---

**记住**：没有贡献太小，没有帮助太少。每个 star、每个建议、每个测试都对项目很有价值！