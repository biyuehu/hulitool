import BeautifyJs from 'js-beautify'

export type JsonValidationResult = { ok: true } | { ok: false; error: unknown }

export const formatHtml = (val: string): string => BeautifyJs.html(val, { indent_size: 4 })

export const zipHtml = (val: string): string =>
  val.length === 0
    ? ''
    : val
        .replace(/<!--([\s\S]*?)-->|<!--/g, '')
        .replace(/( * )/g, ' ')
        .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1')
        .replace(/;+/g, ';')
        .replace(/\n/g, '')
        .replace(', ', ',')
        .replace('> <', '><')
        .replace('" ', '"')
        .replace(', ', ',')

export const formatCss = (val: string): string => BeautifyJs.css(val, { indent_size: 4 })

export const zipCss = (val: string): string =>
  val
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*([{}:;,])\s*/g, '$1')
    .replace(/;}/g, '}')
    .trim()

export const formatJs = (val: string): string => BeautifyJs.js(val, { indent_size: 4 })

export const zipJs = (val: string): string =>
  val.length === 0
    ? ''
    : val
        .replace(/( * )/g, ' ')
        .replace(/\/\*[\s\S]*?\*\/|([^\\:]|^)\/\/.*$/gm, '$1')
        .replace(/;+/g, ';')
        .replace(/\n/g, '')

export const obfuscateJs = (val: string): string => {
  const minified = zipJs(val)
  if (minified.length === 0) return ''
  const payload = Array.from(new TextEncoder().encode(minified), (b) => (b ^ 0x5a).toString(16).padStart(2, '0')).join(
    '',
  )
  return `((_0x1a,_0x2b)=>{for(let _0x3c=0;_0x3c<_0x1a.length;_0x3c+=2)_0x2b.push(parseInt(_0x1a.slice(_0x3c,_0x3c+2),16)^90);(0,eval)(new TextDecoder().decode(new Uint8Array(_0x2b)))})('${payload}',[])`
}

export const validateJson = (val: string): JsonValidationResult => {
  try {
    JSON.parse(val)
    return { ok: true }
  } catch (error) {
    return { ok: false, error }
  }
}

export const formatJson = (val: string): string => BeautifyJs.js(val, { indent_size: 4 })

export const zipJson = (val: string): string => {
  try {
    return JSON.stringify(JSON.parse(val))
  } catch {
    return val.replace(/\s+/g, '')
  }
}

export const encodeJsonUnicode = (val: string): string => {
  JSON.parse(val)
  return val.replace(/[\u0080-\uffff]/g, (ch) => `\\u${ch.charCodeAt(0).toString(16).padStart(4, '0')}`)
}

export const decodeJsonUnicode = (val: string): string => {
  JSON.parse(val)
  return val.replace(/\\(\\|u[0-9a-fA-F]{4})/g, (match, group: string) => {
    if (group === '\\') return '\\\\'
    const code = parseInt(group.slice(1), 16)
    return code < 0x20 || code === 0x22 || code === 0x5c ? match : String.fromCharCode(code)
  })
}
