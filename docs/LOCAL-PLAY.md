# 本地桌宠 1.2.0

本版以本地完成验证的实现更新 mutuxiang/ballon，并准备 TapTap 渠道包。运动模式的 WorkGame 圆环判定、飞来物件和弹性出招动作从原始提交 b23d363 复用，不连接脚踏或传感器。

右键“和小人玩一局”进入游玩；W/A/S/D 对应左侧上/左/下/右，I/J/K/L 对应右侧上/左/下/右。物件中心抵达圆环时按它标出的字母。方向目标按 100 BPM 每两拍安排一次，成功击退 15 个立即完成一轮；最多提供 40 次来袭作为漏击余量；移除交替快踩与蓄力环节，攻击从左右半区的不同斜向进入，使用 Web Audio 时钟驱动判定，暂停和失焦都会同时暂停音乐与判定。长按不连发，错误方向不会得分，可以在判定窗口内纠正。游玩中桌宠窗口隐藏，关闭游戏恢复桌宠；平时的键盘互动保持默认开启。

默认只开放原始小人。累计成功命中 8/20/40/65/95 次，分别解锁摸鱼/顺气/散班味/续命/放风。主进程验证游玩窗口，进度在 userData/play-progress-v1.json 保存；普通打字不会提供解锁经验。已有配色与尺寸设置保留，旧存档选中的未解锁主题回到默认。

首次使用气泡只在未确认的新引导版本出现，右键打开菜单或点击“知道啦”后记录完成。气泡采用点阵、星芒和粗描边漫画元素，逐帧投影头部位置并跟随；放在小人头部上方，正常互动不常驻气泡。气泡图为内置 image_gen 生成的透明 PNG，文字由实际界面绘制，支持点击穿透命中检测。

气泡初稿提示词：Production game UI asset, a single charming comic speech bubble for a quirky inflatable office-worker desktop pet. Wide horizontal rounded hand-drawn cream white bubble with smooth slightly irregular thick near-black ink outline and tiny understated offset butter-yellow accent shadow, short speech tail pointing down at bottom center. Large clean EMPTY interior reserved for real Chinese interface text. Flat vector-like crisp edges. No letters, no words, no symbols, no faces, no characters, no decorations inside, no background. Genuine transparent alpha around bubble. Aspect ratio about 2:1. Cheerful restrained editorial cartoon style, readable as a small first-launch tutorial.

音乐复用 obscure music 的 Music loop variations，作者页面明确提供 CC0、100 BPM；选入原包 level1-step1 和 level1-step2，转换为 PCM WAV 并随包离线使用。曲目来源及处理记录见 public/music/LICENSE.txt。来源：https://opengameart.org/content/music-loop-variations 。未采用流行歌曲或仅标注“免版税”但授权不清的录音。

全屏修复包括：打包解出 Windows 助手脚本；桌宠不抢应用焦点；打开菜单前捕获外部窗口；排除桌面与任务栏；全屏成功回执与超时错误；Esc 或退出专注还原原窗口；异步菜单动作完成后再关闭，游玩窗口接回焦点。

验证：63 项自动测试通过。保留原版漫画计分板、背景人物和星星命中效果；核对多角度攻击、移除交替快踩、弯动及改变窗口尺寸时的居中、真实漏击的粒子/表情/闪烁/音效，以及完整音乐键盘流程。移除音量控件，默认音乐音量为 40%。最新实测证据见 release-prep/release-120-qa-result.json；原生助手全屏与恢复证据为 release-prep/native-focus-qa-result.json。测试数据使用独立 profile，不写入用户的实际游玩进度。

最终气泡提示词：A production UI comic speech bubble for an inflatable office-worker desktop pet. Transparent background. Horizontal cream paper speech bubble, approx 2:1, bold irregular black ink contour and short tail pointing downward at center. Deliberate visible manga/comic elements: three energetic black speed strokes just outside upper-left corner, tiny four-point butter-yellow sparkle outside upper-right, a small patch of sparse black halftone dots only along the OUTER bottom-left rim, offset golden-yellow ink shadow. Slight asymmetry, confident hand-drawn editorial comic style. LARGE CLEAN EMPTY CENTER for real interface text, no dots behind text. No text, lettering, mascot, logos or characters. All decorative elements stay close to bubble perimeter and not in a wide empty border. Actual transparent alpha around complete asset. Crisp sharp outlines, no blur or grain.

已通过 GitHub 只读查询确认 ballon-2.0/main 最新提交仍为 b23d363012ea26d28c7ef32cf78ccf5e9730e4d4。原仓库不写入。

游玩修正：角色根位置固定在圆环的初始站位，身体只在受限范围内局部弯动，不再逐帧平移追随身体中心；每局复位姿态。攻击来袭角度约覆盖左右各 ±54°，可从屏幕上、下边缘斜向进入。标注恢复原版蓝/橙圆形箭头、物件速度线和尺寸，原来的脚标替换为左右侧与键盘字母。受击恢复原版无敌闪烁、18 条漏气粒子、受伤表情、音效及气量下降。交替快踩流程和界面已移除。移除音量控件，默认音乐音量为 40%。最新实测证据见 release-prep/release-120-qa-result.json。
