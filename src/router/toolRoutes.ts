import type { RouteRecordRaw } from 'vue-router'

export interface ToolRouteMeta {
  name: string
  descr?: string
  icon?: string
  page?: boolean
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
        meta: { name: '正则测试', descr: '实时高亮 / 捕获组 / 替换预览' },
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
        meta: { name: 'YAML/TOML 互转', descr: 'JSON / YAML / TOML 互转' },
      },
      {
        path: 'jsonpath',
        component: () => import('@/views/tools/code/JsonPathCom.vue'),
        meta: { name: 'JSONPath 提取', descr: '过滤、切片与递归路径查询' },
      },
      {
        path: 'text-stats',
        component: () => import('@/views/tools/code/TextStatsCom.vue'),
        meta: { name: '文本词频统计', descr: '字符数 / 字节 / 阅读时长 / 词频' },
      },
      {
        path: 'subtitle',
        component: () => import('@/views/tools/code/SubtitleCom.vue'),
        meta: { name: '字幕歌词互转', descr: 'SRT / VTT / ASS / LRC' },
      },
      {
        path: 'pangu',
        component: () => import('@/views/tools/code/PanguCom.vue'),
        meta: { name: '盘古之白', descr: '中英文与数字自动空格排版' },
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
        meta: { name: 'Unicode', descr: '编码转换与字符码点检视' },
      },
      {
        path: 'base64',
        component: () => import('@/views/tools/security/Base64Com.vue'),
        meta: { name: 'Base64', descr: 'Base64()' },
      },
      {
        path: 'html-entity',
        component: () => import('@/views/tools/security/HtmlCom.vue'),
        meta: { name: 'HTML实体', descr: 'HTML实体转义' },
      },
      {
        path: 'url',
        component: () => import('@/views/tools/security/UrlCom.vue'),
        meta: { name: 'URL 与 Query', descr: 'URL 编解码与 Query 参数拆装' },
      },
      {
        path: 'text',
        component: () => import('@/views/tools/security/TextCom.vue'),
        meta: { name: '文本转义', descr: '经典的反斜杠' },
      },
      {
        path: 'hash',
        component: () => import('@/views/tools/security/HashCom.vue'),
        meta: { name: '哈希', descr: 'MD5 / SHA256...' },
      },
      {
        path: 'cipher',
        component: () => import('@/views/tools/security/LockCom.vue'),
        meta: { name: '加密', descr: 'AES / DES...' },
      },
      {
        path: 'jwt',
        component: () => import('@/views/tools/security/JwtCom.vue'),
        meta: { name: 'JWT 解析', descr: '过期检查 / HS256 验签' },
      },
      {
        path: 'classic-cipher',
        component: () => import('@/views/tools/security/CipherCom.vue'),
        meta: { name: '经典密码', descr: '莫尔斯电码 / 盲文 / 凯撒' },
      },
      {
        path: 'radix',
        component: () => import('@/views/tools/security/RadixCom.vue'),
        meta: { name: '进制转换', descr: '2–62 进制互转与位宽检视' },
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
        meta: { name: 'SVG 精简', descr: '安全清理与预览' },
      },
      {
        path: 'audio',
        component: () => import('@/views/tools/media/AudioCom.vue'),
        meta: { name: '节拍器与噪音', descr: 'Web Audio 本地合成' },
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
        meta: { name: 'UA标识解析', descr: '浏览器与设备 User-Agent 解析' },
      },
      {
        path: 'color',
        component: () => import('@/views/tools/life/ColorCom.vue'),
        meta: { name: '颜色工坊', descr: 'HEX / RGB / HSL / 对比度 / 调色板' },
      },
      {
        path: 'traditional-colors',
        component: () => import('@/views/standalone/TraditionalColorsPage.vue'),
        meta: { name: '传统色图鉴', descr: '中国传统色 977 色 / 日本传统色 250 色', page: true },
      },
      {
        path: 'time',
        component: () => import('@/views/tools/life/TimeCom.vue'),
        meta: { name: '时间检视', descr: '时间戳 / 时区 / 相对时间 / 批量转换' },
      },
      {
        path: 'cron',
        component: () => import('@/views/tools/life/CronCom.vue'),
        meta: { name: 'Cron 预览', descr: '表达式说明与未来触发时间' },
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
        meta: { name: '历法生肖与日期计算', descr: '星座 / 生肖 / 天干地支 / 日期差值' },
      },
      {
        path: 'unit-convert',
        component: () => import('@/views/tools/life/UnitConvertCom.vue'),
        meta: { name: '单位换算与 BMI', descr: '长度 / 质量 / 温度 / 存储 / BMI 体征' },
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
        meta: { name: '乐理小工具', descr: '音程 / 音阶 / 和弦 / 五度圈 / 试听' },
      },
      {
        path: 'logic',
        component: () => import('@/views/tools/lab/LogicCom.vue'),
        meta: { name: '命题逻辑实验室', descr: '真值表 / 主范式 / 等价与蕴含反例' },
      },
      {
        path: 'type-structure',
        component: () => import('@/views/tools/lab/TypeStructureCom.vue'),
        meta: { name: '类型结构探索器', descr: 'ADT 和积分解 / 模式函子 / 变型与同构检验' },
      },
      {
        path: 'bnf',
        component: () => import('@/views/tools/lab/BnfCom.vue'),
        meta: { name: 'BNF / EBNF 实验室', descr: 'Earley 文法解析、派生树与随机生成' },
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
