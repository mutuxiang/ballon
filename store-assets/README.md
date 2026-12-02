# TapTap 美术资产 v2

当前素材以 [taptap-v5/README.md](taptap-v5/README.md) 为准：只有原绿色横版宣传图改为 #FFE138，居中人物放大并从底部出界；其他素材保留蓝、粉、绿配色，透明 Logo 已恢复。6 个字段已保存并回读核对，未提交审核。

复用用户已有 Figma 页面 `407:7` 的插画和字标，保持原图的粉、绿配色与人物造型。Figma 仅做读取、截图和导出，没有修改原稿，没有调用 Figma 生图、矢量生成或 Weave 模型。

透明黑色 Logo 通过内置 image_gen 去除原绿色底色；其余物料由原导出资产在本地画布排版适配，没有重新生成角色。对应提示词保存在 logo-extraction-prompt.txt。

| 场景 | 文件 | 尺寸 | 处理 |
|---|---|---|---|
| 横版宣传图 | taptap-v2/banner.png | 1920×1080 | 绿色原插画、原字标与桌宠版文案 |
| PC 横封面 | taptap-v2/cover.png | 920×430 | 原插画与透明字标重排 |
| PC 竖封面 | taptap-v2/cover-vertical.png | 1200×1800 | 粉色原插画与奶白原字标 |
| 游戏库背景 | taptap-v2/library-hero.png | 3840×1240 | 无文字绿色插画背景，预留平台标题区域 |
| 透明 Logo | taptap-v2/logo.png | 2172×724 | image_gen 透明底提取 |
| 方形宣传图 | taptap-v2/square-promo.png | 1440×1440 | 原插画和字标重排 |

已移除旧海报中的“脚蹬”“FOOT PEDAL”“STEP”等硬件或踩踏宣传。真实游戏截图和实机视频继续使用客户端渲染录制，不把海报当作游戏截图。

尺寸、文件大小与校验摘要见 manifest.json。TapTap 草稿回填状态以本次服务器读回为准；保存素材不代表平台审核通过。

6 项素材已上传并写入游戏 1120305 的资料草稿，回读核对通过；尚未提交审核。

## 当前更新 v3

横版封面、竖版封面和游戏库背景现使用 taptap-v3 对应文件。横封面补回误删字段；横竖封面仅保留游戏中英文字标，不含额外宣传语。背景重做为四位大幅人物横向组合，左侧约五分之一留给平台 UI，其他区域增加人物与流线；无文字。尺寸及摘要见 taptap-v3/manifest.json，内置 image_gen 提示词见 taptap-v3/wallpaper-prompt.txt。未使用 Figma 生图或积分模型。

## 当前横版封面 v4

横版封面改用 taptap-v4/cover.png：蓝底环形人物原画，1840×860。Figma 原生矢量重新组合，所有人物保留原始形态，统一等比缩放，不重画、不拉宽。来源及缩放检查见 taptap-v4/README.md、proportion-audit.json。已上传并回读确认。竖封面及背景仍用 v3。

## 右键菜单专注图标

专注模式现使用四角取景框加中心圆的线性 SVG 图标，与菜单其他线性图标保持一致。此前试用的圆脸小太阳原矢量（407:184）保存在 figma-source/focus-sun.svg，不再用于菜单。
