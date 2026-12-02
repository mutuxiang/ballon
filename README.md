# 鼓足气 · 桌宠版 1.1.1

Windows x64 桌面伙伴。从 ballon-2.0 的 b23d363 派生，仅向 mutuxiang/ballon 提交。

保留透明置顶桌宠、拖动、换肤、缩放和拍照取色。移除脚踏、传感器、运动游戏、运动任务与提醒。

键盘互动随启动自动开启，无需硬件。最近 5 秒的敲击频率影响充气状态，每次打字带来短促鼓胀回弹和抖动；空闲后逐渐平复。右键可进入或退出专注模式，Esc 退出，不显示进度条。仅在内存中保留短时敲击时间，不保存或上传输入内容；退出 App 即停止监听。拍照取色按需请求摄像头，照片在本机处理。

开发：npm ci，然后 npm run pet。
验证：npm test 和 npm run build。
打包：npm run pack:win，输出 release/win-unpacked，直接运行其中的 exe。

分享安装包：npm run pack:share，输出 release-share/ballon-desktop-pet-1.1.1-setup-x64.exe。适用于 Windows 10/11 64 位，双击安装，可选择安装位置并创建快捷方式。此版本独立运行，无需硬件或 TapTap 客户端；安装包尚未进行代码签名。公开下载见 https://github.com/mutuxiang/ballon/releases/tag/v1.1.1 。

TapTap 的正式上线前置事项见 docs/TAPTAP.md；已接入平台启动校验，使用 npm run pack:taptap 生成渠道包；尚需平台下载启动的端到端自测。
