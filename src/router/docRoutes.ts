import type { RouteRecordRaw } from 'vue-router'

export interface DocOrigin {
  from?: string
  doc?: string
}

export interface DocRouteMeta {
  name: string
  descr?: string
  origin?: DocOrigin
  icon?: string
  color?: string
  page?: boolean
}

export interface DocGroup {
  name: string
  icon: string
  color?: string
  items: (RouteRecordRaw & { meta: DocRouteMeta })[]
}

export const docGroups: DocGroup[] = [
  {
    name: '在线接口',
    icon: 'cloud_circle',
    color: 'mdui-text-color-purple-a700',
    items: [
      {
        path: 'seimg',
        component: () => import('@/components/doc/SeimgCom.vue'),
        meta: {
          name: '随机色图',
          origin: { from: 'IALAPI', doc: 'https://hotaru.icu/archives/221/' },
          icon: 'collections',
          color: 'mdui-text-color-teal-a400',
        },
      },
      {
        path: 'hitokoto',
        component: () => import('@/components/doc/HitokotoCom.vue'),
        meta: {
          name: '糊狸一言',
          origin: { from: 'IALAPI', doc: 'https://hotaru.icu/archives/129/' },
          icon: 'announcement',
          color: 'mdui-text-color-lime-a700',
        },
      },
      {
        path: 'mcmotd',
        component: () => import('@/components/doc/McmotdCom.vue'),
        meta: {
          name: 'MCMOTD',
          descr: 'MCBE&JE服务器状态查询',
          origin: { from: 'HULIAPI', doc: 'https://api.hotaru.icu/iluh/motdpe' },
          icon: '<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2727"><path d="M170.666667 85.333333h682.666666a85.333333 85.333333 0 0 1 85.333334 85.333334v682.666666a85.333333 85.333333 0 0 1-85.333334 85.333334H170.666667a85.333333 85.333333 0 0 1-85.333334-85.333334V170.666667a85.333333 85.333333 0 0 1 85.333334-85.333334m85.333333 170.666667v170.666667h170.666667v85.333333H341.333333v256h85.333334v-85.333333h170.666666v85.333333h85.333334v-256h-85.333334v-85.333333h170.666667V256h-170.666667v170.666667h-170.666666V256H256z" fill="" p-id="2728"></path></svg>',
          color: 'mdui-text-color-green-a400',
        },
      },
      {
        path: 'mcskin',
        component: () => import('@/components/doc/McskinCom.vue'),
        meta: {
          name: 'MC皮肤查询',
          descr: '获取MinecraftJava正版用户的皮肤与披风',
          origin: { from: 'HULIAPI', doc: 'https://api.hotaru.icu/iluh/mcskin' },
          icon: '<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1415"><path d="M870 126H663.8c-17.4 0-32.9 11.9-37 29.3C614.3 208.1 567 246 512 246s-102.3-37.9-114.8-90.7c-4.1-17.4-19.5-29.3-37-29.3H154c-24.3 0-44 19.7-44 44v252c0 24.3 19.7 44 44 44h75v388c0 24.3 19.7 44 44 44h478c24.3 0 44-19.7 44-44V466h75c24.3 0 44-19.7 44-44V170c0-24.3-19.7-44-44-44z m-28 268H723v432H301V394H182V198h153.3c28.2 71.2 97.5 120 176.7 120s148.5-48.8 176.7-120H842v196z" p-id="1416"></path></svg>',
          color: 'mdui-text-color-grey-400',
        },
      },
    ],
  },
  {
    name: '代码处理',
    icon: 'code',
    color: 'mdui-text-color-orange-800',
    items: [
      {
        path: 'code_html',
        component: () => import('@/components/doc/Code/HtmlCom.vue'),
        meta: { name: 'HTML&XML', descr: '格式化 / 压缩' },
      },
      {
        path: 'code_css',
        component: () => import('@/components/doc/Code/CssCom.vue'),
        meta: { name: 'CSS', descr: '格式化 / 压缩' },
      },
      {
        path: 'code_js',
        component: () => import('@/components/doc/Code/JsCom.vue'),
        meta: { name: 'JS', descr: '运行 / 格式化 / 压缩 / 混淆' },
      },
      {
        path: 'code_json',
        component: () => import('@/components/doc/Code/JsonCom.vue'),
        meta: { name: 'JSON', descr: '检验 / 格式化 / 压缩 / 编码' },
      },
    ],
  },
  {
    name: '编码加密',
    icon: 'lock_outline',
    color: 'mdui-text-color-cyan-700',
    items: [
      {
        path: 'lock_unicode',
        component: () => import('@/components/doc/Lock/UnicodeCom.vue'),
        meta: { name: 'Unicode', descr: '万国码转换' },
      },
      {
        path: 'lock_base64',
        component: () => import('@/components/doc/Lock/Base64Com.vue'),
        meta: { name: 'Base64', descr: 'Base64()' },
      },
      {
        path: 'lock_html',
        component: () => import('@/components/doc/Lock/HtmlCom.vue'),
        meta: { name: 'HTML实体', descr: 'HTML实体转义' },
      },
      {
        path: 'lock_url',
        component: () => import('@/components/doc/Lock/UrlCom.vue'),
        meta: { name: 'URL', descr: '地址链接编码' },
      },
      {
        path: 'lock_text',
        component: () => import('@/components/doc/Lock/TextCom.vue'),
        meta: { name: '文本转义', descr: '经典的反斜杠' },
      },
      {
        path: 'lock_hash',
        component: () => import('@/components/doc/Lock/HashCom.vue'),
        meta: { name: '哈希', descr: 'MD5 / SHA256...' },
      },
      {
        path: 'lock_lock',
        component: () => import('@/components/doc/Lock/LockCom.vue'),
        meta: { name: '加密', descr: 'AES / DES...' },
      },
    ],
  },
  {
    name: '图片工具',
    icon: 'image',
    color: 'mdui-text-color-pink-accent',
    items: [
      {
        path: 'img_png2ico',
        component: () => import('@/components/doc/Img/Png2icoCom.vue'),
        meta: { name: 'ICO', descr: 'PNG转ICO' },
      },
      {
        path: 'img_base64',
        component: () => import('@/components/doc/Img/Base64Com.vue'),
        meta: { name: 'Base64&Img', descr: '图片转Base64' },
      },
      {
        path: 'img_qrcode',
        component: () => import('@/components/doc/Img/QrcodeCom.vue'),
        meta: { name: 'QR Code', descr: '二维码生成' },
      },
    ],
  },
  {
    name: '日常工具',
    icon: 'extension',
    color: 'mdui-text-color-green-accent',
    items: [
      {
        path: 'tool_lifecount',
        component: () => import('@/components/doc/Tool/LifecountCom.vue'),
        meta: { name: '人生小格' },
      },
      { path: 'tool_emuyu', component: () => import('@/components/doc/Tool/EmuyuCom.vue'), meta: { name: '电子木鱼' } },
      {
        path: 'tool_tomato',
        component: () => import('@/components/doc/Tool/TomatoCom.vue'),
        meta: { name: '番茄时钟' },
      },
      {
        path: 'tool_pixiv',
        component: () => import('@/views/page/ToolPixivPage.vue'),
        meta: { name: 'Pixiv搜图', page: true },
      },
      { path: 'tool_ua', component: () => import('@/components/doc/Tool/UaCom.vue'), meta: { name: 'UA标识解析' } },
      { path: 'tool_color', component: () => import('@/components/doc/Tool/ColorCom.vue'), meta: { name: '随机颜色' } },
      { path: 'tool_time', component: () => import('@/components/doc/Tool/TimeCom.vue'), meta: { name: '时间转换' } },
      {
        path: 'tool_random',
        component: () => import('@/components/doc/Tool/RandomCom.vue'),
        meta: { name: '随机数生成' },
      },
    ],
  },
]

export const docRoutes: (RouteRecordRaw & { meta: DocRouteMeta })[] = docGroups.flatMap((g) => g.items)
