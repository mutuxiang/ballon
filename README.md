# 鼓足气 · 桌宠版 1.2.0

Windows x64 桌面伙伴。从 ballon-2.0 的 b23d363 派生，仅向 mutuxiang/ballon 提交，不改动原仓库。

透明置顶桌宠支持拖动、五档大小、拍照取色与轻柔的键盘互动，无需脚踏、传感器或其他硬件。键盘互动随启动开启，仅在内存中计算短时敲击频率，不保存或上传输入文字。首次漫画气泡跟随头部，确认后不再显示。右键进入专注模式，Esc 退出；没有进度条。

右键“和小人玩一局”打开游玩模式。保留原版漫画计分板、圆环、方向箭头、出招和受击反馈，使用 WASD / IJKL 操作；CC0 音乐与多角度攻击按拍点同步。成功击退 15 个结束一轮，角色根位置固定在圆环中央，只做局部弯动；移除交替快踩和音量控件。初始只提供原始小人，通过游玩依次解锁五套主题，进度保存在本机。

开发：`npm ci`，然后 `npm run pet`。验证：`npm test` 和 `npm run build`。

- 本地直启目录：`npm run pack:win` → `release/win-unpacked`。
- 分享安装包：`npm run pack:share` → `release-share/ballon-desktop-pet-1.2.0-setup-x64.exe`，独立运行，无需 TapTap 客户端。
- TapTap 渠道包：`npm run pack:taptap` → `release-taptap/win-unpacked`，需通过 TapTap PC 客户端联网启动校验。

[下载 Windows 安装包](https://github.com/mutuxiang/ballon/releases/tag/v1.2.0)。当前安装包未进行代码签名。TapTap 后台上传、绑定、资质审核与正式上线是分开的步骤，实际平台状态见 docs/TAPTAP.md。

游玩规则、测试及气泡生成记录见 docs/LOCAL-PLAY.md；音乐来源和 CC0 授权见 public/music/LICENSE.txt；隐私说明见 docs/PRIVACY.md。
