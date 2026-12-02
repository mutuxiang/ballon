# TapTap PC 提交准备

当前包为 Windows x64 免费桌宠候选测试包。已接入 TapSDK PC C++ 4.6.1，但尚未完成 TapTap 客户端下载启动的端到端自测，不代表已经具备正式上线条件。

## 提交资料草稿
名称：鼓足气
简介：一只随打字节奏充气摇摆的小人，陪你工作，也陪你放空。
详情：透明桌面伙伴，支持拖动、五档大小、主题皮肤和拍照取色。启动后键盘互动自动开启，，小人随敲击频率变得有精神，停下来时一起休息。无需脚踏设备。
平台：Windows x64；键盘鼠标；不含付费、广告、账号和在线服务。
隐私说明：键盘互动随 App 自动开启，只计算频率，不存储按键内容；退出 App 停止监听。配色设置存储在本机；拍照功能仅本地处理。
图标：public/brand/app-icon.ico 和 app-logo.png。
截图：需从最终包实机截取静止、打字互动、换肤菜单等真实画面。

## 包体
本地直启包：npm ci && npm test && npm run pack:win。
TapTap 渠道包：npm run pack:taptap，输出 release-taptap/win-unpacked。
将 release-taptap/win-unpacked 的完整内容作为纯净包上传，启动项选择其中的 exe；不要只上传单个 exe。
上传后从 TapTap 客户端下载，验收首次启动、自动键盘互动、专注模式、停止输入恢复、退出后无残留进程、拍照拒绝授权和多显示器拖动。

## 尚需开发者完成的平台事项
1. 已有 PC 游戏「鼓足气」（游戏 ID 1120305，厂商 ID 563230），Client ID 与公钥已配置。Electron 已通过 Koffi 调用官方 SDK，接入重启检查、初始化、游戏身份核对、回调与退出清理。仍需上传渠道包并从 TapTap 客户端下载启动完成端到端自测，不得把此包标为正式上线完成。
2. 根据后台要求补充主体资质、著作权和素材授权资料、隐私政策的公开地址、联系方式及商店截图；确认资源使用权。
3. 最终包体完成平台自测和审核。建议取得代码签名证书后签名；当前包体未签名。

官方要求与上传流程：
https://developer.taptap.cn/docs/pc-store/guide/document-guide/
https://developer.taptap.cn/docs/pc-store/guide/pc-bundle/

正式上线必须接入启动校验 SDK；免费测试也需按平台实际审核要求确认接入方式。

用户提供的 Client ID：c6lpsnt6hvo5mbrrdr，记录于 desktop/taptap-config.json；Client Public Key 已提供并通过 RSA 2048 位格式校验。当前已接入启动校验，平台端到端自测尚未完成。

当前 PC C++ SDK 初始化需 Client Public Key，参考：https://developer.taptap.cn/docs/pc/cpp-sdk/quickstart/

渠道包固定在包内标记为 TapTap 渠道，无运行时跳过校验开关；本地直启包不启用 SDK。渠道包 exe 目录需保留 taptap_api.dll。正式渠道包禁止携带 taptap_client_id.txt 调试配置。
