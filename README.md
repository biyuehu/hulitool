# Romi Tool

<div align="center">

**纯前端离线优先与轻量在线接口结合的工具集合站点，聚焦单页体验与本地计算。**

`Vue 3` · `TypeScript` · `Vite` · `MDUI 2` · `CodeMirror 6` · `Bun` · `Biome`

[Live Site](https://t.arimuraromi.com) · [Blog](https://i.arimuraromi.com)

</div>

## Features

- **本地优先计算**：文本/编码/安全/媒体/时间/逻辑等核心工具均在浏览器本地完成，无需上传数据。
- **在线接口集成**：随机色图、随机一言、MCMOTD、MC皮肤查询、Pixiv搜图等工具接入 `https://i.arimuraromi.com/api/` 接口。
- **6 大分类共 39 项工具**：
  - **在线接口**：随机色图、随机一言、MCMOTD、MC皮肤查询、Pixiv搜图
  - **代码与文本**：HTML&XML、CSS、JS、JSON、正则测试、文本对比、表格互转、YAML/TOML 互转、JSONPath 提取、文本词频统计
  - **编码与安全**：Unicode、Base64、HTML实体、URL 与 Query、文本转义、哈希、加密、JWT 解析、经典密码
  - **图片与媒体**：ICO、Base64&Img、QR Code、图片处理、SVG 精简、节拍器与噪音、底图生成、字幕歌词互转
  - **生活与效率**：人生小格、电子木鱼、番茄时钟、UA标识解析、颜色工坊、时间检视、Cron 预览、随机数生成
  - **兴趣实验室**：日语假名实验室、乐理小工具、命题逻辑实验室

## Stacks

- **Framework & UI**：Vue 3 (`<script setup>`)、Vue Router、Pinia、MDUI 2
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
