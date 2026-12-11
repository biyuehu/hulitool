import pkg from '../package.json'

export const APP_INFO = {
  name: 'FoxTool',
  displayName: 'FoxTool*',
  version: pkg.version,
  license: pkg.license,
  author: 'Himeno Sena',
} as const

export const SITE_URLS = {
  portal: 'https://i.arimuraromi.com',
  apiBase: 'https://i.arimuraromi.com/api/',
  donate: 'https://biyuehu.github.io',
  githubProfile: 'https://github.com/biyuehu',
  githubRepo: 'https://github.com/biyuehu/foxtool',
} as const
