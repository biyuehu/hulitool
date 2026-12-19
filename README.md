<div align="center">

<img src="./public/images/logo.png" width="88" height="88" alt="Romi Tool">

# Romi Tool

**纯前端离线优先与轻量在线接口结合的工具集合站点，聚焦单页体验与本地计算。**

`Vue 3` · `TypeScript` · `Vite` · `MDUI 2` · `CodeMirror 6` · `Bun` · `Biome`

[Live Site](https://t.arimuraromi.com) · [Blog](https://i.arimuraromi.com)

</div>

## Features

- **本地优先计算**：文本、编码、安全、媒体、时间与逻辑实验等核心工具均在浏览器本地完成，无需上传数据。
- **在线接口集成**：随机色图、随机一言、MCMOTD、MC皮肤查询、Pixiv搜图、B站封面获取与网易云音乐接入 `https://i.arimuraromi.com/api/` 或直连公共接口。
- **双主题配色**：内置 **有村ロミ**（默认）与 **姬野星奏** 两套完整 MD3 Light/Dark 色板，联动默认背景图、高亮强调色与全局滚动条，支持 Auto / Light / Dark 模式及自定义背景图。
- **6 大分类共 60 项工具**：
  - **在线接口**（7）：随机色图、随机一言、MCMOTD、MC皮肤查询、Pixiv搜图、B站封面获取、网易云音乐
  - **代码与文本**（13）：HTML&XML、CSS、JS、JSON、正则测试、文本对比、表格互转、YAML/TOML 互转、JSONPath 提取、文本词频统计、字幕歌词互转、盘古之白、Haskell 查询手册
  - **编码与安全**（10）：Unicode、Base64、HTML实体、URL 与 Query、文本转义、哈希、加密、JWT 解析、经典密码、进制转换
  - **图片与媒体**（8）：ICO、Base64&Img、QR Code、图片处理、SVG 精简、节拍器与噪音、底图生成、图库画廊
  - **生活与效率**（14）：人生小格、电子木鱼、番茄时钟、UA标识解析、颜色工坊、传统色图鉴、时间检视、Cron 预览、随机数生成、特殊符号一揽、Linux 命令手册、历法生肖与日期计算、单位换算与 BMI、随机决策器
  - **兴趣实验室**（8）：日语假名实验室、乐理小工具、命题逻辑实验室、类型结构探索器、BNF / EBNF 实验室、模拟钢琴、科目三灯光模拟、丝袜泼水实验室

## Stacks

- **Framework & UI**：Vue 3、Vue Router、Pinia、MDUI 2
- **Editor & Core**：CodeMirror 6、Zod、js-yaml、smol-toml、jsonpath-plus、croner、dayjs
- **Toolchain**：TypeScript、Vite、Bun、Biome

## Development

```bash
bun install
bun run dev
bun run check
bun run build
bun run test
```

## License

基于 GPL-3.0 协议分发。
