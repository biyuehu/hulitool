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
