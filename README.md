<div align="center">

<img src="./public/images/logo.png" width="96" height="96" alt="Romi Tool">

# Romi Tool

**纯前端离线优先与轻量在线接口结合的工具集合站点，聚焦单页体验与本地计算。**

[在线访问](https://t.arimuraromi.com) · [GitHub](https://github.com/biyuehu/romitool)

</div>

<p align="center">
  <img src="./screenshots/image.png" alt="Romi Tool Screenshot" height="310">
</p>

## 特性

- **本地优先计算**：文本处理、编码解码、加解密、格式转换、图像处理与形式化/交互实验均在浏览器本地执行，默认无需上传数据。
- **双主题配色系统**：基于 MD3 色彩规范构建完整的 Light / Dark 双模式色板，联动默认背景图、高亮强调色、链接与全局滚动条；支持 `Auto` / `Light` / `Dark` 及自定义背景图 URL。
- **轻量在线接口**：少量联网查询与媒体获取功能接入 `https://i.arimuraromi.com/api/` 或公共接口，并与本地核心逻辑解耦。
- **状态持久化**：主题偏好、部分工具配置与工作内容通过 Pinia / `localStorage` 本地保存，支持 URL 参数分享的场景可开箱复现。
- **统一路由与说明**：通过单一份路由清单驱动侧边栏导航、首页检索与面包屑头部，核心规范类工具内置简要说明与权威参考链接。
- **模块化六大分类**：涵盖 **在线接口**、**代码与文本**、**编码与安全**、**图片与媒体**、**生活与效率** 与 **兴趣实验室**（具体工具以应用内导航与首页检索为准）。

## 技术栈

| 类别 | 依赖 |
| --- | --- |
| 框架与 UI | Vue 3、Vue Router 5、Pinia 4（`pinia-plugin-persistedstate`）、MDUI 2 |
| 编辑器与渲染 | CodeMirror 6（HTML/CSS/JS/JSON/One Dark）、Three.js、`qrcode.vue` |
| 解析与计算 | Zod、js-yaml、smol-toml、jsonpath-plus、js-beautify、crypto-js、js-base64、croner、dayjs、ua-parser-js、png2icons |
| 工具链与质量 | TypeScript 5.9、Vite 8、Vue TSC、Bun、Biome 2、Lefthook |

## 开发与验证

需要本地安装 [Bun](https://bun.sh/)。

```bash
# 安装依赖
bun install

# 启动开发服务器
bun run dev

# 类型检查与 Biome 校验/格式化
bun run check

# 单独执行 lint / 格式化
bun run lint
bun run format

# 运行单元测试
bun run test

# 类型检查并构建生产产物
bun run build

# 预览生产构建
bun run preview
```

仓库配置了 `lefthook` pre-commit 钩子，提交时会自动执行 `biome`、`bun test` 与 `vue-tsc`。

## 协议

基于 **GPL-3.0** 协议分发，详见仓库内 [LICENSE](LICENSE) 文件。
