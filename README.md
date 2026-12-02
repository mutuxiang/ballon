# 鼓足气 · 桌宠版 1.1.0

Windows x64 桌面伙伴。从 ballon-2.0 的 b23d363 派生，仅向 mutuxiang/ballon 提交。

保留透明置顶桌宠、拖动、换肤、缩放和拍照取色。移除脚踏、传感器、运动游戏、运动任务与提醒。

右键小人 → 开启键盘互动。最近 5 秒的敲击频率影响充气状态和摇摆，空闲后自然躺平。关闭互动会停止全局监听，每次启动默认关闭。仅在内存中保留短时的敲击时间，不保存或上传输入内容。拍照取色按需请求摄像头，照片在本机处理。

开发：npm ci，然后 npm run pet。
验证：npm test 和 npm run build。
打包：npm run pack:win，输出 release/win-unpacked，直接运行其中的 exe。

TapTap 的正式上线前置事项见 docs/TAPTAP.md；当前为候选测试包，尚未完成平台启动校验接入。
