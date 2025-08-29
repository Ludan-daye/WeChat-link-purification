# 测试链接清单

本文档包含用于手动测试的链接样例，每个测试用例都说明了原始链接和期望的净化结果。

## 基础参数净化测试

### 测试用例 1：普通微信分享链接
**原始链接：**
```
https://example.com/article?id=123&scene=1&clicktime=1693456789&from=timeline&wx_header=1#wechat_redirect
```

**期望净化结果：**
```
https://example.com/article?id=123
```

**说明：** 移除 scene、clicktime、from、wx_header 参数和 #wechat_redirect hash

### 测试用例 2：公众号文章链接
**原始链接：**
```
https://mp.weixin.qq.com/s?__biz=MzA1234567890&mid=2247484567&idx=1&sn=abcdef1234567890&chksm=900abcdef&scene=23&srcid=0829abcdef&sharer_sharetime=1693456789&sharer_shareid=67890&from=timeline&isappinstalled=0#wechat_redirect
```

**期望净化结果：**
```
https://mp.weixin.qq.com/s?__biz=MzA1234567890&mid=2247484567&idx=1&sn=abcdef1234567890
```

**说明：** 保留公众号必需参数(__biz, mid, idx, sn)，移除追踪参数

### 测试用例 3：保持 UTM 参数
**原始链接：**
```
https://shop.example.com/product?id=123&utm_source=wechat&utm_medium=social&utm_campaign=summer_sale&scene=1&from=timeline
```

**期望净化结果：**
```
https://shop.example.com/product?id=123&utm_source=wechat&utm_medium=social&utm_campaign=summer_sale
```

**说明：** 保留业务参数和 UTM 参数，移除微信追踪参数

## 重定向外壳解包测试

### 测试用例 4：weixin110 安全外壳
**原始链接：**
```
https://weixin110.qq.com/security/readtemplate?t=safety/page&url=https%3A%2F%2Fexample.com%2Farticle%3Fid%3D123%26price%3D99&scene=1&clicktime=1693456789
```

**期望净化结果：**
```
https://example.com/article?id=123&price=99
```

**说明：** 解包安全外壳，提取真实链接，移除外壳追踪参数

### 测试用例 5：公众号重定向
**原始链接：**
```
https://mp.weixin.qq.com/mp/redirect?url=https%3A%2F%2Fshop.example.com%2Fproduct%3Fid%3D456&from=timeline&scene=23
```

**期望净化结果：**
```
https://shop.example.com/product?id=456
```

**说明：** 解包公众号重定向，直接跳转到目标链接

### 测试用例 6：多层重定向
**原始链接：**
```
https://weixin110.qq.com/security/readtemplate?url=https%3A%2F%2Fmp.weixin.qq.com%2Fmp%2Fredirect%3Furl%3Dhttps%253A%252F%252Fexample.com%252F&scene=1
```

**期望净化结果：**
```
https://example.com/
```

**说明：** 递归解包多层重定向，直达最终链接

## 参数保护测试

### 测试用例 7：身份认证参数保护
**原始链接：**
```
https://api.example.com/callback?token=abc123&session=xyz789&scene=1&from=timeline&sign=def456
```

**期望净化结果：**
```
https://api.example.com/callback?token=abc123&session=xyz789&sign=def456
```

**说明：** 保护认证和安全参数，移除追踪参数

### 测试用例 8：业务参数保护
**原始链接：**
```
https://payment.example.com/pay?orderId=ORD123456&amount=99.00&currency=CNY&scene=1&mpshare=1
```

**期望净化结果：**
```
https://payment.example.com/pay?orderId=ORD123456&amount=99.00&currency=CNY
```

**说明：** 保护业务关键参数，移除分享追踪参数

### 测试用例 9：OAuth 参数保护
**原始链接：**
```
https://auth.example.com/oauth/callback?code=AUTH_CODE_123&state=random_state_456&scene=23&clicktime=1693456789
```

**期望净化结果：**
```
https://auth.example.com/oauth/callback?code=AUTH_CODE_123&state=random_state_456
```

**说明：** 保护 OAuth 授权参数，移除追踪参数

## 边界情况测试

### 测试用例 10：极长 URL
**原始链接：**
```
https://example.com/very/long/path/with/many/segments?param1=value1&param2=value2&param3=very_long_value_that_might_cause_issues_in_some_systems&scene=1&from=timeline&wx_header=1&mpshare=1&clicktime=1693456789&enterid=12345&ascene=67890
```

**期望净化结果：**
```
https://example.com/very/long/path/with/many/segments?param1=value1&param2=value2&param3=very_long_value_that_might_cause_issues_in_some_systems
```

**说明：** 正确处理极长 URL，移除所有追踪参数

### 测试用例 11：特殊字符编码
**原始链接：**
```
https://example.com/search?q=%E5%BE%AE%E4%BF%A1&category=%E6%96%87%E7%AB%A0&scene=1&from=timeline#wechat_redirect
```

**期望净化结果：**
```
https://example.com/search?q=%E5%BE%AE%E4%BF%A1&category=%E6%96%87%E7%AB%A0
```

**说明：** 正确处理 URL 编码，保持中文参数完整性

### 测试用例 12：复杂锚点
**原始链接：**
```
https://example.com/page?id=123&scene=1#section-title-with-chinese-微信分享
```

**期望净化结果：**
```
https://example.com/page?id=123#section-title-with-chinese-微信分享
```

**说明：** 保留有意义的锚点，仅移除 wechat_redirect

## 负面测试用例（应保持不变）

### 测试用例 13：企业内部系统
**原始链接：**
```
https://internal.company.com/sso?ticket=SSO_TICKET_123&redirect=dashboard&scene=1
```

**期望结果：** **不应净化**（如在白名单中）
```
https://internal.company.com/sso?ticket=SSO_TICKET_123&redirect=dashboard&scene=1
```

**说明：** 白名单域名应完全跳过处理

### 测试用例 14：SAML 单点登录
**原始链接：**
```
https://sso.example.com/saml/acs?SAMLResponse=PHNhbWxwOlJlc3BvbnNl&RelayState=app_dashboard&scene=1
```

**期望净化结果：**
```
https://sso.example.com/saml/acs?SAMLResponse=PHNhbWxwOlJlc3BvbnNl&RelayState=app_dashboard
```

**说明：** 保护 SAML 参数，仅移除追踪参数

### 测试用例 15：金融支付链接
**原始链接：**
```
https://pay.bank.com/gateway?merchantId=12345&orderId=PAY_123&amount=1000&sign=HMAC_SIGNATURE&timestamp=1693456789&scene=1
```

**期望净化结果：**
```
https://pay.bank.com/gateway?merchantId=12345&orderId=PAY_123&amount=1000&sign=HMAC_SIGNATURE&timestamp=1693456789
```

**说明：** 保护所有金融相关参数，包括安全时间戳

## 回归测试用例

### 测试用例 16：纯净链接（无需处理）
**原始链接：**
```
https://example.com/article?id=123&category=tech
```

**期望净化结果：**
```
https://example.com/article?id=123&category=tech
```

**说明：** 无追踪参数的链接应保持不变

### 测试用例 17：仅含 hash 的链接
**原始链接：**
```
https://example.com/page#wechat_redirect
```

**期望净化结果：**
```
https://example.com/page
```

**说明：** 仅移除微信相关 hash，保留 URL 主体

### 测试用例 18：空参数处理
**原始链接：**
```
https://example.com/page?scene=&from=timeline&id=123
```

**期望净化结果：**
```
https://example.com/page?id=123
```

**说明：** 正确处理空参数值的情况

## 性能测试用例

### 测试用例 19：大量参数
**原始链接：**
```
https://example.com/page?p1=1&p2=2&p3=3&p4=4&p5=5&scene=1&from=timeline&p6=6&p7=7&p8=8&p9=9&p10=10&clicktime=123&p11=11&p12=12&p13=13&p14=14&p15=15&mpshare=1&p16=16&p17=17&p18=18&p19=19&p20=20
```

**期望净化结果：**
```
https://example.com/page?p1=1&p2=2&p3=3&p4=4&p5=5&p6=6&p7=7&p8=8&p9=9&p10=10&p11=11&p12=12&p13=13&p14=14&p15=15&p16=16&p17=17&p18=18&p19=19&p20=20
```

**说明：** 在大量参数中准确识别和移除追踪参数

## 测试执行说明

### 手动测试步骤
1. 安装扩展的开发版本
2. 在浏览器中打开测试链接
3. 检查地址栏中的最终 URL 是否符合期望结果
4. 验证页面功能是否正常
5. 检查浏览器开发者工具中的网络请求

### 自动测试脚本
```javascript
// 将来可以开发的测试脚本示例
const testCases = [
  {
    name: "基础参数净化",
    input: "https://example.com/article?id=123&scene=1&from=timeline",
    expected: "https://example.com/article?id=123"
  }
  // 更多测试用例...
];
```

### 测试环境
- Chrome 最新版本
- Edge 最新版本
- Firefox 最新版本
- 移动端 Kiwi Browser（Android）

### 测试检查点
- [ ] URL 净化结果正确
- [ ] 页面功能完整
- [ ] 无 JavaScript 错误
- [ ] 性能表现良好
- [ ] 历史记录正确更新