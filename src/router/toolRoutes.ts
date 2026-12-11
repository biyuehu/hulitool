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
        path: 'seimg',
        component: () => import('@/views/tools/api/SeimgCom.vue'),
        meta: {
          name: '随机色图',
          icon: 'collections',
        },
      },
      {
        path: 'hitokoto',
        component: () => import('@/views/tools/api/HitokotoCom.vue'),
        meta: {
          name: '糊狸一言',
          icon: 'announcement',
        },
      },
      {
        path: 'mcmotd',
        component: () => import('@/views/tools/api/McmotdCom.vue'),
        meta: {
          name: 'MCMOTD',
          descr: 'MCBE&JE服务器状态查询',
          icon: '<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2727"><path d="M170.666667 85.333333h682.666666a85.333333 85.333333 0 0 1 85.333334 85.333334v682.666666a85.333333 85.333333 0 0 1-85.333334 85.333334H170.666667a85.333333 85.333333 0 0 1-85.333334-85.333334V170.666667a85.333333 85.333333 0 0 1 85.333334-85.333334m85.333333 170.666667v170.666667h170.666667v85.333333H341.333333v256h85.333334v-85.333333h170.666666v85.333333h85.333334v-256h-85.333334v-85.333333h170.666667V256h-170.666667v170.666667h-170.666666V256H256z" fill="" p-id="2728"></path></svg>',
        },
      },
      {
        path: 'mcskin',
        component: () => import('@/views/tools/api/McskinCom.vue'),
        meta: {
          name: 'MC皮肤查询',
          descr: '获取MinecraftJava正版用户的皮肤与披风',
          icon: '<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1415"><path d="M870 126H663.8c-17.4 0-32.9 11.9-37 29.3C614.3 208.1 567 246 512 246s-102.3-37.9-114.8-90.7c-4.1-17.4-19.5-29.3-37-29.3H154c-24.3 0-44 19.7-44 44v252c0 24.3 19.7 44 44 44h75v388c0 24.3 19.7 44 44 44h478c24.3 0 44-19.7 44-44V466h75c24.3 0 44-19.7 44-44V170c0-24.3-19.7-44-44-44z m-28 268H723v432H301V394H182V198h153.3c28.2 71.2 97.5 120 176.7 120s148.5-48.8 176.7-120H842v196z" p-id="1416"></path></svg>',
        },
      },
      {
        path: 'pixiv',
        component: () => import('@/views/standalone/ToolPixivPage.vue'),
        meta: { name: 'Pixiv搜图', page: true },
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
        path: 'piano',
        component: () => import('@/views/tools/lab/PianoCom.vue'),
        meta: { name: '模拟钢琴', descr: '多八度琴键 / 键盘弹奏 / 音阶高亮' },
      },
    ],
  },
]

export const toolRoutes: (RouteRecordRaw & { meta: ToolRouteMeta })[] = toolGroups.flatMap((g) => g.items)
