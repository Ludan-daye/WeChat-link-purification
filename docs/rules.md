# 净化规则清单

## 默认移除的追踪参数

以下参数在默认配置下会被自动移除：

### 微信分享追踪参数
```
scene          # 场景标识
clicktime      # 点击时间戳
enterid        # 进入ID
ascene         # 场景码
chksm          # 校验和
exportkey      # 导出密钥
mpshare        # 公众号分享标识
wx_header      # 微信头部参数
share          # 分享标识
from           # 来源标识
isappinstalled # 应用安装状态
wfr            # 微信分享跳转标识
```

### 其他追踪参数
```
weixin_share_redirect  # 微信分享重定向
platform              # 平台标识
pass_ticket           # 通行票据
forceh5              # 强制H5标识
biz                  # 业务标识
mid                  # 消息ID
idx                  # 索引
sn                   # 序列号
appinstall           # 应用安装参数
key                  # 通用密钥参数
uin                  # 用户标识
```

### Hash 参数净化
```
#wechat_redirect     # 微信重定向Hash标识
```

## UTM 参数处理策略

**默认保留** UTM 参数（不移除），因为：
- UTM 参数是标准的营销分析参数
- 许多网站依赖 UTM 进行流量分析
- 移除可能影响内容创作者的数据统计

UTM 参数包括：
```
utm_source      # 流量来源
utm_medium      # 媒介
utm_campaign    # 活动名称
utm_term        # 关键词
utm_content     # 内容
```

**用户可在选项页面中选择是否移除 UTM 参数。**

## 重定向外壳识别

### 微信安全外壳域名
以下域名的链接会被识别为重定向外壳，扩展会尝试提取其中的真实链接：

```
weixin110.qq.com        # 微信安全提醒页
security.wechat.com     # 微信安全中心
```

### 公众号重定向路径
```
mp.weixin.qq.com/mp/redirect     # 公众号链接重定向
mp.weixin.qq.com/mp/waerrpage    # 公众号错误页重定向
```

### 提取规则
真实链接通常在以下参数中：
- `url=` - 最常见的真实链接参数
- `target=` - 备选的目标链接参数
- `redirect=` - 重定向目标参数

## 黑白名单策略

### 默认行为
- **全局生效**：默认对所有域名生效
- **黑名单**：默认为空（不排除任何域名）
- **白名单优先**：白名单中的域名完全不处理

### 白名单建议
建议加入白名单的域名类型：
```
# 企业内部系统
*.company.com
intranet.*

# 单点登录系统
sso.*
auth.*
login.*

# 金融交易系统
pay.*
payment.*
bank.*
```

### 黑名单建议
通常不需要设置黑名单，但可考虑：
```
# 已知的问题域名
problematic-site.com
broken-redirect.com
```

## 参数保护规则

以下类型的参数**默认不会被移除**，以避免破坏网站功能：

### 身份认证参数
```
token          # 访问令牌
access_token   # 访问令牌
refresh_token  # 刷新令牌
session        # 会话标识
sessionid      # 会话ID
auth           # 认证参数
ticket         # 票据参数
```

### 业务功能参数
```
id             # 记录ID
pid            # 产品ID
orderId        # 订单ID
userId         # 用户ID
page           # 页码
limit          # 限制数量
offset         # 偏移量
```

### 安全相关参数
```
sign           # 签名参数
signature      # 数字签名
hash           # 哈希值
checksum       # 校验和
nonce          # 随机数
timestamp      # 安全时间戳
```

### SAML/OAuth 参数
```
SAMLResponse   # SAML响应
SAMLRequest    # SAML请求
code           # OAuth授权码
state          # OAuth状态参数
client_id      # 客户端ID
```

## 特殊情况处理

### 公众号文章链接
对于 `mp.weixin.qq.com/s/` 格式的公众号文章：
- **保留** `__biz`, `mid`, `idx`, `sn` 等必需参数
- **移除** `chksm`, `scene`, `from` 等追踪参数
- **保持** 文章链接的可访问性

### 小程序链接
对于小程序相关链接：
- 识别小程序特有参数
- 保持小程序跳转的正确性
- 移除非功能性的追踪参数

### 企业微信链接
对于企业微信相关链接：
- 保留企业身份相关参数
- 移除个人追踪参数
- 确保企业功能正常

## 规则优先级

规则应用的优先级顺序：

1. **白名单** - 完全跳过处理
2. **用户自定义保护参数** - 用户指定不移除的参数
3. **内置保护规则** - 系统默认保护的参数类型
4. **用户自定义移除参数** - 用户指定要移除的参数
5. **默认移除规则** - 系统默认移除的参数

## 版本化策略

### 规则版本管理
- 规则库采用语义化版本号 (Semantic Versioning)
- 主版本号：破坏性变更（移除之前保留的参数）
- 次版本号：功能性变更（新增移除参数、新增保护参数）
- 补丁版本号：修复性变更（修复误删、误保留）

### 更新机制
- 规则更新随扩展版本发布
- 用户可选择是否应用新规则
- 提供规则回滚功能

## 自定义规则示例

### 移除自定义参数
```json
{
  "removeParams": [
    "custom_track",
    "my_param",
    "debug"
  ]
}
```

### 保护业务参数
```json
{
  "protectParams": [
    "order_id",
    "payment_method",
    "callback_url"
  ]
}
```

### 域名规则
```json
{
  "whitelist": [
    "internal.company.com",
    "*.bank.com"
  ],
  "blacklist": [
    "spam-site.com"
  ]
}
```