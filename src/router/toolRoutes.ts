import type { RouteRecordRaw } from 'vue-router'

export interface ToolGuideLink {
  label: string
  url: string
}

export interface ToolGuide {
  text: string
  links?: ToolGuideLink[]
}

export interface ToolRouteMeta {
  name: string
  descr?: string
  icon?: string
  page?: boolean
  guide?: ToolGuide
}

declare module 'vue-router' {
  interface RouteMeta extends Partial<ToolRouteMeta> {}
}

export interface ToolGroup {
  name: string
  icon: string
  items: (RouteRecordRaw & { meta: ToolRouteMeta })[]
}

export const toolGroups: ToolGroup[] = [
  {
    name: '在线接口',
    icon: 'cloud_circle',
    items: [
      {
        path: 'seximg',
        component: () => import('@/views/tools/api/SeximgCom.vue'),
        meta: {
          name: '随机色图',
          descr: '随机插画预览 / 作者与标签信息',
          icon: 'collections',
        },
      },
      {
        path: 'hitokoto',
        component: () => import('@/views/tools/api/HitokotoCom.vue'),
        meta: {
          name: '随机一言',
          icon: 'announcement',
        },
      },
      {
        path: 'mcmotd',
        component: () => import('@/views/tools/api/McmotdCom.vue'),
        meta: {
          name: 'MCMOTD',
          descr: 'MCBE&JE服务器状态查询',
          icon: 'dns',
        },
      },
      {
        path: 'mcskin',
        component: () => import('@/views/tools/api/McskinCom.vue'),
        meta: {
          name: 'MC皮肤查询',
          descr: '获取MinecraftJava正版用户的皮肤与披风',
          icon: 'face',
        },
      },
      {
        path: 'pixiv',
        component: () => import('@/views/standalone/ToolPixivPage.vue'),
        meta: { name: 'Pixiv搜图', icon: 'travel_explore', page: true },
      },
      {
        path: 'bili-cover',
        component: () => import('@/views/tools/api/BiliCoverCom.vue'),
        meta: { name: 'B站封面获取', descr: 'BV/AV 号与链接提取高清封面', icon: 'smart_display' },
      },
      {
        path: 'netease-music',
        component: () => import('@/views/tools/api/NeteaseMusicCom.vue'),
        meta: { name: '网易云音乐', descr: '单曲与歌单封面及音频解析', icon: 'music_note' },
      },
    ],
  },
  {
    name: '代码与文本',
    icon: 'code',
    items: [
      {
        path: 'html',
        component: () => import('@/views/tools/code/HtmlCom.vue'),
        meta: { name: 'HTML&XML', descr: '格式化 / 压缩' },
      },
      {
        path: 'css',
        component: () => import('@/views/tools/code/CssCom.vue'),
        meta: { name: 'CSS', descr: '格式化 / 压缩' },
      },
      {
        path: 'js',
        component: () => import('@/views/tools/code/JsCom.vue'),
        meta: { name: 'JS', descr: '运行 / 格式化 / 压缩 / 混淆' },
      },
      {
        path: 'json',
        component: () => import('@/views/tools/code/JsonCom.vue'),
        meta: { name: 'JSON', descr: '检验 / 格式化 / 压缩 / 编码' },
      },
      {
        path: 'regex',
        component: () => import('@/views/tools/code/RegexCom.vue'),
        meta: {
          name: '正则测试',
          descr: '实时高亮 / 捕获组 / 替换预览',
          guide: {
            text: '基于 JS RegExp 引擎执行实时匹配：g 全局匹配、i 忽略大小写、m 多行模式（^/$ 匹配每行首尾）、s 使点号匹配换行、u 启用完整 Unicode 匹配；支持 () 捕获组与 (?<name>) 命名捕获组。',
            links: [
              {
                label: 'MDN RegExp 指南',
                url: 'https://developer.mozilla.org/zh-CN/docs/Web/JavaScript/Guide/Regular_expressions',
              },
            ],
          },
        },
      },
      {
        path: 'diff',
        component: () => import('@/views/tools/code/DiffCom.vue'),
        meta: { name: '文本对比', descr: '纯本地行级 Diff' },
      },
      {
        path: 'table-convert',
        component: () => import('@/views/tools/code/TableConvertCom.vue'),
        meta: { name: '表格互转', descr: 'CSV / TSV / Markdown / JSON 互转' },
      },
      {
        path: 'structured',
        component: () => import('@/views/tools/code/StructuredCom.vue'),
        meta: {
          name: 'YAML/TOML 互转',
          descr: 'JSON / YAML / TOML 互转',
          guide: {
            text: 'JSON 语法严格且无注释，适合前后端数据交换；YAML 通过缩进表达层级、支持注释与锚点复用，常用于编排配置；TOML 以显式节（[table]）组织键值，类型清晰且不易缩进出错，常用于工程清单。',
            links: [
              { label: 'YAML 1.2 规范', url: 'https://yaml.org/spec/1.2.2/' },
              { label: 'TOML v1.0 规范', url: 'https://toml.io/cn/v1.0.0' },
            ],
          },
        },
      },
      {
        path: 'jsonpath',
        component: () => import('@/views/tools/code/JsonPathCom.vue'),
        meta: {
          name: 'JSONPath 提取',
          descr: '过滤、切片与递归路径查询',
          guide: {
            text: '类似 XPath 的 JSON 结构化路径查询语言：$ 代表根对象，@ 代表当前过滤节点，. 取子属性，.. 递归后代搜索，* 匹配全部字段/元素，[start:end] 数组切片，[?(@.price < 10)] 按条件筛选。',
            links: [{ label: 'RFC 9535 (JSONPath)', url: 'https://www.rfc-editor.org/rfc/rfc9535.html' }],
          },
        },
      },
      {
        path: 'text-stats',
        component: () => import('@/views/tools/code/TextStatsCom.vue'),
        meta: { name: '文本词频统计', descr: '字符数 / 字节 / 阅读时长 / 词频' },
      },
      {
        path: 'subtitle',
        component: () => import('@/views/tools/code/SubtitleCom.vue'),
        meta: {
          name: '字幕歌词互转',
          descr: 'SRT / VTT / ASS / LRC',
          guide: {
            text: 'SRT 以序号+时间段+纯文本构成，兼容性最广；WebVTT 是 HTML5 原生字幕标准，支持样式与定位；ASS（Advanced SubStation Alpha）支持字体、位置与动画特效；LRC 为按行时间戳的音乐同步歌词格式。',
            links: [{ label: 'W3C WebVTT 规范', url: 'https://www.w3.org/TR/webvtt1/' }],
          },
        },
      },
      {
        path: 'pangu',
        component: () => import('@/views/tools/code/PanguCom.vue'),
        meta: {
          name: '盘古之白',
          descr: '中英文与数字自动空格排版',
          guide: {
            text: '「盘古之白」指在中日韩全角文字与半角英文、数字、符号之间自动插入一个半角空格的排版习惯（遵循 W3C 中文排版需求），同时避免在括号、引号内部或全角标点旁误插空格，从而显著提升混排文本的可读性。',
            links: [
              { label: 'W3C 中文排版需求', url: 'https://www.w3.org/TR/clreq/' },
              { label: 'pangu.js', url: 'https://github.com/vinta/pangu.js' },
            ],
          },
        },
      },
      {
        path: 'haskell',
        component: () => import('@/views/standalone/HaskellManualPage.vue'),
        meta: { name: 'Haskell 查询手册', descr: 'Hoogle 函数与类型签名反查及 Haddock 文档', page: true },
      },
    ],
  },
  {
    name: '编码与安全',
    icon: 'lock_outline',
    items: [
      {
        path: 'unicode',
        component: () => import('@/views/tools/security/UnicodeCom.vue'),
        meta: {
          name: 'Unicode',
          descr: '编码转换与字符码点检视',
          guide: {
            text: 'Unicode 为全球字符分配唯一编号（码点，写作 U+XXXX）。UTF-8 使用 1–4 字节变长编码且完全兼容 ASCII；UTF-16 对基本平面（U+0000–U+FFFF）用 2 字节，对 Emoji 等增补平面字符则拆为高低代理对（Surrogate Pair，4 字节）。',
            links: [{ label: 'Unicode 标准', url: 'https://home.unicode.org/' }],
          },
        },
      },
      {
        path: 'base64',
        component: () => import('@/views/tools/security/Base64Com.vue'),
        meta: {
          name: 'Base64',
          descr: 'Base64()',
          guide: {
            text: 'Base64 将每 3 个字节（24 bit）拆分为 4 组 6 bit，映射到 64 个可见 ASCII 字符，末尾不足 3 字节时以 = 补齐。注意 Base64 只是编码而非加密，任何人都可以直接解码，不能用于隐藏敏感信息。',
            links: [{ label: 'RFC 4648', url: 'https://www.rfc-editor.org/rfc/rfc4648.html' }],
          },
        },
      },
      {
        path: 'html-entity',
        component: () => import('@/views/tools/security/HtmlCom.vue'),
        meta: {
          name: 'HTML实体',
          descr: 'HTML实体转义',
          guide: {
            text: 'HTML 实体把 <、>、&、"、\' 等具有语法含义的字符转换为 &lt;、&gt; 等安全形式，避免浏览器将其误解析为标签或脚本；在渲染用户输入的富文本或拼接属性时，正确的实体转义是防范 XSS 注入的基础手段。',
            links: [{ label: 'WHATWG 实体规范', url: 'https://html.spec.whatwg.org/multipage/named-characters.html' }],
          },
        },
      },
      {
        path: 'url',
        component: () => import('@/views/tools/security/UrlCom.vue'),
        meta: {
          name: 'URL 与 Query',
          descr: 'URL 编解码与 Query 参数拆装',
          guide: {
            text: 'URL 只允许有限 ASCII 字符，非 ASCII 或保留字符需经百分号编码（%XX）。encodeURI 会保留 :/?#&= 等结构分隔符，适合编码完整链接；encodeURIComponent 会转义所有分隔符，适合编码单个 Query 参数值。',
            links: [
              { label: 'RFC 3986', url: 'https://www.rfc-editor.org/rfc/rfc3986.html' },
              { label: 'MDN URLSearchParams', url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/URLSearchParams' },
            ],
          },
        },
      },
      {
        path: 'text',
        component: () => import('@/views/tools/security/TextCom.vue'),
        meta: { name: '文本转义', descr: '经典的反斜杠' },
      },
      {
        path: 'hash',
        component: () => import('@/views/tools/security/HashCom.vue'),
        meta: {
          name: '哈希',
          descr: 'MD5 / SHA256...',
          guide: {
            text: '哈希算法把任意长度输入映射为固定长度摘要，具有单向不可逆和雪崩效应。MD5 与 SHA-1 已被证实存在碰撞攻击风险，仅适合文件完整性校验；安全签名、密码校验等场景应使用 SHA-256、SHA-512 或带密钥的 HMAC。',
            links: [
              {
                label: 'MDN SubtleCrypto',
                url: 'https://developer.mozilla.org/zh-CN/docs/Web/API/SubtleCrypto/digest',
              },
            ],
          },
        },
      },
      {
        path: 'cipher',
        component: () => import('@/views/tools/security/LockCom.vue'),
        meta: { name: '加密', descr: 'AES / DES...' },
      },
      {
        path: 'jwt',
        component: () => import('@/views/tools/security/JwtCom.vue'),
        meta: {
          name: 'JWT 解析',
          descr: '过期检查 / HS256 验签',
          guide: {
            text: 'JWT（JSON Web Token）由 Header（算法与类型）、Payload（声明数据）和 Signature（防篡改签名）三段 Base64Url 字符串以点号连接而成。注意前两段仅做编码未加密，任何持有 Token 者均可解码查看内容，不可存放密码等机密信息。',
            links: [
              { label: 'RFC 7519 (JWT)', url: 'https://www.rfc-editor.org/rfc/rfc7519.html' },
              { label: 'jwt.io', url: 'https://jwt.io/' },
            ],
          },
        },
      },
      {
        path: 'classic-cipher',
        component: () => import('@/views/tools/security/CipherCom.vue'),
        meta: {
          name: '经典密码',
          descr: '莫尔斯电码 / 盲文 / 凯撒',
          guide: {
            text: '收录三种经典古典编码/加密：莫尔斯电码用短点（.）与长划（-）组合表示字母数字；盲文点字使用 Unicode 2×3 六点阵列；凯撒密码将字母表循环移位固定偏移量（现代视角下仅作教学与趣味演示）。',
          },
        },
      },
      {
        path: 'radix',
        component: () => import('@/views/tools/security/RadixCom.vue'),
        meta: {
          name: '进制转换',
          descr: '2–62 进制互转与位宽检视',
          guide: {
            text: '支持 2–62 进制之间的 BigInt 任意精度整数互转。在计算机固定位宽（8/16/32/64 位）表示中，正数原码/反码/补码相同；负数最高位为符号位 1，反码对数值位逐位取反，补码再加 1（从而消除 +0/-0 歧义并统一加减法电路）。',
          },
        },
      },
    ],
  },
  {
    name: '图片与媒体',
    icon: 'image',
    items: [
      {
        path: 'png2ico',
        component: () => import('@/views/tools/media/Png2icoCom.vue'),
        meta: { name: 'ICO', descr: 'PNG转ICO' },
      },
      {
        path: 'img-base64',
        component: () => import('@/views/tools/media/Base64Com.vue'),
        meta: { name: 'Base64&Img', descr: '图片转Base64' },
      },
      {
        path: 'qrcode',
        component: () => import('@/views/tools/media/QrcodeCom.vue'),
        meta: { name: 'QR Code', descr: '二维码生成' },
      },
      {
        path: 'img-editor',
        component: () => import('@/views/tools/media/ImageProcessCom.vue'),
        meta: { name: '图片处理', descr: '缩放 / 比例裁切 / 压缩导出' },
      },
      {
        path: 'svg',
        component: () => import('@/views/tools/media/SvgCom.vue'),
        meta: {
          name: 'SVG 精简',
          descr: '安全清理与预览',
          guide: {
            text: '在保留矢量路径与视觉属性的前提下，剥离 XML 注释、编辑器元数据、<script> 标签、javascript: 伪协议及 on* 内联事件，减小文件体积并防范嵌入式 SVG 带来的 XSS 风险。',
            links: [{ label: 'MDN SVG 文档', url: 'https://developer.mozilla.org/zh-CN/docs/Web/SVG' }],
          },
        },
      },
      {
        path: 'audio',
        component: () => import('@/views/tools/media/AudioCom.vue'),
        meta: {
          name: '节拍器与噪音',
          descr: 'Web Audio 本地合成',
          guide: {
            text: '全部音频由浏览器 Web Audio API 实时合成，无音频文件下载。白噪音各频率能量密度相等，听感较锐；粉红噪音每升高一个倍频程功率衰减 3dB，更接近自然风声；布朗噪音（红噪音）低频能量集中，类似瀑布、海浪与雷雨声。',
          },
        },
      },
      {
        path: 'wallpaper',
        component: () => import('@/views/tools/media/WallpaperCom.vue'),
        meta: { name: '底图生成', descr: '纯色 / 渐变 / 网格 / 点阵壁纸' },
      },
      {
        path: 'beauty',
        component: () => import('@/views/standalone/BeautyGalleryPage.vue'),
        meta: { name: '图库画廊', descr: '3,614 张精选图库瀑布流与随机浏览', page: true },
      },
    ],
  },
  {
    name: '生活与效率',
    icon: 'extension',
    items: [
      {
        path: 'lifecount',
        component: () => import('@/views/tools/life/LifecountCom.vue'),
        meta: { name: '人生小格', descr: '人生进度 400 格可视化' },
      },
      {
        path: 'emuyu',
        component: () => import('@/views/tools/life/EmuyuCom.vue'),
        meta: { name: '电子木鱼', descr: '敲击积攒电子功德' },
      },
      {
        path: 'tomato',
        component: () => import('@/views/tools/life/TomatoCom.vue'),
        meta: { name: '番茄时钟', descr: '专注工作与休息计时' },
      },
      {
        path: 'ua',
        component: () => import('@/views/tools/life/UaCom.vue'),
        meta: {
          name: 'UA标识解析',
          descr: '浏览器与设备 User-Agent 解析',
          guide: {
            text: 'User-Agent 请求头用于向服务端声明客户端的浏览器内核、版本号、操作系统与设备型号。由于历史兼容原因字符串常包含大量伪装字段（如 Mozilla/5.0），且现代浏览器正推进 UA 冻结（UA Reduction）以减少指纹追踪。',
            links: [
              { label: 'MDN User-Agent', url: 'https://developer.mozilla.org/zh-CN/docs/Web/HTTP/Headers/User-Agent' },
            ],
          },
        },
      },
      {
        path: 'color',
        component: () => import('@/views/tools/life/ColorCom.vue'),
        meta: {
          name: '颜色工坊',
          descr: 'HEX / RGB / HSL / 对比度 / 调色板',
          guide: {
            text: 'WCAG 2.1 通过前景色与背景色的相对亮度比衡量可读性：普通正文文本需达到 4.5:1（AA 级）或 7:1（AAA 级），大号粗体文本需达到 3:1；支持通过上传/拖拽/粘贴图片量化提取主色并实时联动配色。',
            links: [{ label: 'W3C WCAG 2.1', url: 'https://www.w3.org/TR/WCAG21/#contrast-minimum' }],
          },
        },
      },
      {
        path: 'traditional-colors',
        component: () => import('@/views/standalone/TraditionalColorsPage.vue'),
        meta: { name: '传统色图鉴', descr: '中国传统色 977 色 / 日本传统色 250 色', page: true },
      },
      {
        path: 'time',
        component: () => import('@/views/tools/life/TimeCom.vue'),
        meta: {
          name: '时间检视',
          descr: '时间戳 / 时区 / 相对时间 / 批量转换',
          guide: {
            text: 'Unix 时间戳表示自协调世界时（UTC）1970-01-01 00:00:00 起经过的秒数（不含闰秒）：10 位通常精确到秒（s），13 位精确到毫秒（ms）；ISO 8601（如 2026-12-17T12:00:00Z）为跨时区交换的标准字符串格式。',
          },
        },
      },
      {
        path: 'cron',
        component: () => import('@/views/tools/life/CronCom.vue'),
        meta: {
          name: 'Cron 预览',
          descr: '表达式说明与未来触发时间',
          guide: {
            text: 'Cron 表达式用于定义周期性定时任务：标准 5 位依次为「分(0-59) 时(0-23) 日(1-31) 月(1-12) 周(0-6)」，6 位格式在最前增加「秒」；* 匹配所有值，*/n 表示每隔 n 个单位，a-b 表示区间，a,b 表示枚举。',
            links: [
              { label: 'Crontab Guru', url: 'https://crontab.guru/' },
              { label: 'Croner 文档', url: 'https://croner.56k.guru/' },
            ],
          },
        },
      },
      {
        path: 'random',
        component: () => import('@/views/tools/life/RandomCom.vue'),
        meta: { name: '随机数生成', descr: '区间整数与随机字符串' },
      },
      {
        path: 'symbols',
        component: () => import('@/views/tools/life/SymbolsCom.vue'),
        meta: { name: '特殊符号一揽', descr: '分类符号检索与一键复制' },
      },
      {
        path: 'linuxman',
        component: () => import('@/views/tools/life/LinuxManCom.vue'),
        meta: { name: 'Linux 命令手册', descr: '614 个常用 Linux 命令检索与手册查阅' },
      },
      {
        path: 'zodiac-calendar',
        component: () => import('@/views/tools/life/ZodiacCalendarCom.vue'),
        meta: {
          name: '历法生肖与日期计算',
          descr: '星座 / 生肖 / 天干地支 / 日期差值',
          guide: {
            text: '十二星座按太阳在黄道上的公历日期区间划分；十二生肖依据中国农历新年（春节）交界切换，因此每年公历 1–2 月春节前后出生者需对照农历年判定；日柱通过 1900 年基准偏移计算六十甲子周期。',
          },
        },
      },
      {
        path: 'unit-convert',
        component: () => import('@/views/tools/life/UnitConvertCom.vue'),
        meta: {
          name: '单位换算与 BMI',
          descr: '长度 / 质量 / 温度 / 存储 / BMI 体征',
          guide: {
            text: '注意存储容量两套标准：硬盘厂商与 SI 国际单位制使用十进制（1 KB = 1000 B，1 GB = 10⁹ B），而操作系统内存常用二进制前缀（1 KiB = 1024 B，1 GiB = 2³⁰ B）；BMI（体重÷身高²）不区分体脂与肌肉含量，仅作健康体征初筛参考。',
          },
        },
      },
      {
        path: 'decision',
        component: () => import('@/views/tools/life/DecisionCom.vue'),
        meta: {
          name: '随机决策器',
          descr: '自定义问题集合、权重与本地持久化抽签',
          guide: {
            text: '支持创建不同决策问题（如吃什么、去哪儿、玩什么、先做什么）并按各选项权重占总有效权重的比例进行加权随机抽取，所有集合与权重配置自动持久化保存到本地。',
          },
        },
      },
    ],
  },
  {
    name: '兴趣实验室',
    icon: 'science',
    items: [
      {
        path: 'kana',
        component: () => import('@/views/tools/lab/KanaCom.vue'),
        meta: { name: '日语假名实验室', descr: '平片假名 / 罗马字 / 五十音 / 测验' },
      },
      {
        path: 'music',
        component: () => import('@/views/tools/lab/MusicCom.vue'),
        meta: {
          name: '乐理小工具',
          descr: '音程 / 音阶 / 和弦 / 五度圈 / 试听',
          guide: {
            text: '基于十二平均律（每个八度均分为 12 个半音，相邻半音频率比 2^(1/12)）构建音程、大小调音阶与三/七和弦；五度圈按纯五度（7 个半音）顺时针排列各调，清晰反映调号中升号/降号的增减规律。',
          },
        },
      },
      {
        path: 'logic',
        component: () => import('@/views/tools/lab/LogicCom.vue'),
        meta: {
          name: '命题逻辑实验室',
          descr: '真值表 / 主范式 / 等价与蕴含反例',
          guide: {
            text: '命题逻辑中各联结词默认优先级从高到低为：否定(¬) > 合取(∧) > 析取(∨) > 蕴含(→) > 等价(↔)。通过枚举全部真值指派生成真值表、主析取范式（极小项和）与主合取范式（极大项积），并检验两式是否逻辑等价或给出反例指派。',
          },
        },
      },
      {
        path: 'type-structure',
        component: () => import('@/views/tools/lab/TypeStructureCom.vue'),
        meta: { name: '类型结构探索器', descr: 'ADT 和积分解 / 模式函子 / 变型与同构检验' },
      },
      {
        path: 'bnf',
        component: () => import('@/views/tools/lab/BnfCom.vue'),
        meta: {
          name: 'BNF / EBNF 实验室',
          descr: 'Earley 文法解析、派生树与随机生成',
          guide: {
            text: 'BNF（巴科斯范式）与 EBNF（支持 ( ) 分组与 * / + / ? 量词）用于形式化定义编程语言或协议的上下文无关文法（CFG）。本工具使用 Earley 解析算法，相比 LL/PEG 能原生处理左递归与二义性文法，并可按最小展开代价随机生成合法语句。',
            links: [
              { label: 'Wikipedia BNF', url: 'https://en.wikipedia.org/wiki/Backus%E2%80%93Naur_form' },
              { label: 'RFC 5234 (ABNF)', url: 'https://www.rfc-editor.org/rfc/rfc5234.html' },
            ],
          },
        },
      },
      {
        path: 'piano',
        component: () => import('@/views/tools/lab/PianoCom.vue'),
        meta: { name: '模拟钢琴', descr: '多八度琴键 / 键盘弹奏 / 音阶高亮' },
      },
      {
        path: 'light-exam',
        component: () => import('@/views/tools/lab/LightExamCom.vue'),
        meta: { name: '科目三灯光模拟', descr: '场景灯光组合模拟与判定解析' },
      },
      {
        path: 'stockings',
        component: () => import('@/views/standalone/StockingsPage.vue'),
        meta: { name: '丝袜泼水实验室', descr: 'Three.js 3D 交互实验', page: true },
      },
    ],
  },
]

export const toolRoutes: (RouteRecordRaw & { meta: ToolRouteMeta })[] = toolGroups.flatMap((g) => g.items)
