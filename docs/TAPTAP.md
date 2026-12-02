# TapTap PC 部署记录 · 1.2.0

2026年12月2日，游戏“鼓足气”（1120305），厂商“象的工作室”（563230）。

## 本次已完成

- Windows x64 TapTap 渠道包 1.2.0 已上传，包体编号 27166，服务端状态 ready。
- 已绑定到现有资料草稿 V-20261202 的 Windows 默认分支，并通过 list-packages 回读核对。
- 游戏简介、PC 更新日志和新版实机截图已保存并核对；当前截图共 4 张。
- 如实选择“未自行接入防沉迷，审核通过后自动应用 TapTap 平台通用防沉迷系统”，回读值为 1。
- 新版包含键盘节奏游玩、击退 15 个结算、固定站位、皮肤解锁、首次漫画引导与专注全屏修复。
- 本地 63 项自动测试通过；独立分享包完整实测成功击退 15 个即结算，根位置漂移近于零，受击音效及闪烁正常。

## 正式上线尚未完成

审核预检仍返回“厂商未认证，无法提交审核”。AI 接入声明、隐私合规、防沉迷材料及适龄分级虽然已保存，仍需完成平台资质流程。因此本次是包体上传、资料更新和草稿绑定完成，尚未提交整版审核，未正式上线。

TapTap PC 客户端下载、SDK 成功启动路径及平台自测尚未完成，不能把本地独立包测试等同于渠道自测。渠道包固定启用 TapSDK PC C++ 4.6.1 启动校验，无运行时跳过开关；exe 目录保留 taptap_api.dll，禁止携带 taptap_client_id.txt 调试文件。

开发者后台：https://developer.taptap.cn/563230/app/1120305/update-app-v2?version=V-20261202

机器可读回执见 deployment-1.2.0.json；软件测试与包体摘要见 validation-1.2.0.json。

## 构建

- 独立安装包：npm run pack:share，输出 release-share/ballon-desktop-pet-1.2.0-setup-x64.exe。
- TapTap 渠道包：npm run pack:taptap，输出 release-taptap/win-unpacked；将完整目录内容压缩成 ZIP，启动项为根目录的 鼓足气.exe。
- 公开源码与独立安装包：https://github.com/mutuxiang/ballon/releases/tag/v1.2.0

隐私政策：docs/PRIVACY.md；AI 素材说明：docs/AI-ASSETS.md；CC0 音乐来源：public/music/LICENSE.txt。
