import type { RouteRecordRaw } from 'vue-router'

export interface DocRouteMeta {
  name: string
  descr?: string
  icon?: string
  page?: boolean
}

declare module 'vue-router' {
  interface RouteMeta extends Partial<DocRouteMeta> {}
}

export interface DocGroup {
  name: string
  icon: string
  items: (RouteRecordRaw & { meta: DocRouteMeta })[]
}

export const docGroups: DocGroup[] = [
  {
    name: '在线接口',
    icon: 'cloud_circle',
    items: [
      {
        path: 'seimg',
        component: () => import('@/components/doc/SeimgCom.vue'),
        meta: {
          name: '随机色图',
          icon: 'collections',
        },
      },
      {
        path: 'hitokoto',
        component: () => import('@/components/doc/HitokotoCom.vue'),
        meta: {
          name: '糊狸一言',
          icon: 'announcement',
        },
      },
      {
        path: 'mcmotd',
        component: () => import('@/components/doc/McmotdCom.vue'),
        meta: {
          name: 'MCMOTD',
          descr: 'MCBE&JE服务器状态查询',
          icon: '<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="2727"><path d="M170.666667 85.333333h682.666666a85.333333 85.333333 0 0 1 85.333334 85.333334v682.666666a85.333333 85.333333 0 0 1-85.333334 85.333334H170.666667a85.333333 85.333333 0 0 1-85.333334-85.333334V170.666667a85.333333 85.333333 0 0 1 85.333334-85.333334m85.333333 170.666667v170.666667h170.666667v85.333333H341.333333v256h85.333334v-85.333333h170.666666v85.333333h85.333334v-256h-85.333334v-85.333333h170.666667V256h-170.666667v170.666667h-170.666666V256H256z" fill="" p-id="2728"></path></svg>',
        },
      },
      {
        path: 'mcskin',
        component: () => import('@/components/doc/McskinCom.vue'),
        meta: {
          name: 'MC皮肤查询',
          descr: '获取MinecraftJava正版用户的皮肤与披风',
          icon: '<svg class="icon" style="width: 1em;height: 1em;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="1415"><path d="M870 126H663.8c-17.4 0-32.9 11.9-37 29.3C614.3 208.1 567 246 512 246s-102.3-37.9-114.8-90.7c-4.1-17.4-19.5-29.3-37-29.3H154c-24.3 0-44 19.7-44 44v252c0 24.3 19.7 44 44 44h75v388c0 24.3 19.7 44 44 44h478c24.3 0 44-19.7 44-44V466h75c24.3 0 44-19.7 44-44V170c0-24.3-19.7-44-44-44z m-28 268H723v432H301V394H182V198h153.3c28.2 71.2 97.5 120 176.7 120s148.5-48.8 176.7-120H842v196z" p-id="1416"></path></svg>',
        },
      },
    ],
  },
  {
    name: '代码处理',
    icon: 'code',
    items: [
      {
        path: 'code_html',
        component: () => import('@/components/doc/code/HtmlCom.vue'),
        meta: { name: 'HTML&XML', descr: '格式化 / 压缩' },
      },
      {
        path: 'code_css',
        component: () => import('@/components/doc/code/CssCom.vue'),
        meta: { name: 'CSS', descr: '格式化 / 压缩' },
      },
      {
        path: 'code_js',
        component: () => import('@/components/doc/code/JsCom.vue'),
        meta: { name: 'JS', descr: '运行 / 格式化 / 压缩 / 混淆' },
      },
      {
        path: 'code_json',
        component: () => import('@/components/doc/code/JsonCom.vue'),
        meta: { name: 'JSON', descr: '检验 / 格式化 / 压缩 / 编码' },
      },
    ],
  },
  {
    name: '编码加密',
    icon: 'lock_outline',
    items: [
      {
        path: 'lock_unicode',
        component: () => import('@/components/doc/lock/UnicodeCom.vue'),
        meta: { name: 'Unicode', descr: '万国码转换' },
      },
      {
        path: 'lock_base64',
        component: () => import('@/components/doc/lock/Base64Com.vue'),
        meta: { name: 'Base64', descr: 'Base64()' },
      },
      {
        path: 'lock_html',
        component: () => import('@/components/doc/lock/HtmlCom.vue'),
        meta: { name: 'HTML实体', descr: 'HTML实体转义' },
      },
      {
        path: 'lock_url',
        component: () => import('@/components/doc/lock/UrlCom.vue'),
        meta: { name: 'URL', descr: '地址链接编码' },
      },
      {
        path: 'lock_text',
        component: () => import('@/components/doc/lock/TextCom.vue'),
        meta: { name: '文本转义', descr: '经典的反斜杠' },
      },
      {
        path: 'lock_hash',
        component: () => import('@/components/doc/lock/HashCom.vue'),
        meta: { name: '哈希', descr: 'MD5 / SHA256...' },
      },
      {
        path: 'lock_lock',
        component: () => import('@/components/doc/lock/LockCom.vue'),
        meta: { name: '加密', descr: 'AES / DES...' },
      },
    ],
  },
  {
    name: '图片工具',
    icon: 'image',
    items: [
      {
        path: 'img_png2ico',
        component: () => import('@/components/doc/img/Png2icoCom.vue'),
        meta: { name: 'ICO', descr: 'PNG转ICO' },
      },
      {
        path: 'img_base64',
        component: () => import('@/components/doc/img/Base64Com.vue'),
        meta: { name: 'Base64&Img', descr: '图片转Base64' },
      },
      {
        path: 'img_qrcode',
        component: () => import('@/components/doc/img/QrcodeCom.vue'),
        meta: { name: 'QR Code', descr: '二维码生成' },
      },
    ],
  },
  {
    name: '日常工具',
    icon: 'extension',
    items: [
      {
        path: 'tool_lifecount',
        component: () => import('@/components/doc/tool/LifecountCom.vue'),
        meta: { name: '人生小格' },
      },
      { path: 'tool_emuyu', component: () => import('@/components/doc/tool/EmuyuCom.vue'), meta: { name: '电子木鱼' } },
      {
        path: 'tool_tomato',
        component: () => import('@/components/doc/tool/TomatoCom.vue'),
        meta: { name: '番茄时钟' },
      },
      {
        path: 'tool_pixiv',
        component: () => import('@/views/standalone/ToolPixivPage.vue'),
        meta: { name: 'Pixiv搜图', page: true },
      },
      { path: 'tool_ua', component: () => import('@/components/doc/tool/UaCom.vue'), meta: { name: 'UA标识解析' } },
      { path: 'tool_color', component: () => import('@/components/doc/tool/ColorCom.vue'), meta: { name: '随机颜色' } },
      { path: 'tool_time', component: () => import('@/components/doc/tool/TimeCom.vue'), meta: { name: '时间转换' } },
      {
        path: 'tool_random',
        component: () => import('@/components/doc/tool/RandomCom.vue'),
        meta: { name: '随机数生成' },
      },
    ],
  },
]

export const docRoutes: (RouteRecordRaw & { meta: DocRouteMeta })[] = docGroups.flatMap((g) => g.items)
