import { describe, expect, test } from 'bun:test'
import { buildUrlQuery, parseUrlQuery } from '@/core/url'

describe('url', () => {
  test('parseUrlQuery extracts base, hash, and params from full URL', () => {
    const parsed = parseUrlQuery('https://i.arimuraromi.com/search?q=romi&tag=dev#top')
    expect(parsed).toEqual({
      ok: true,
      base: 'https://i.arimuraromi.com/search',
      hash: '#top',
      params: [
        { key: 'q', value: 'romi' },
        { key: 'tag', value: 'dev' },
      ],
    })
  })

  test('parseUrlQuery supports bare query strings', () => {
    expect(parseUrlQuery('a=1&b=hello%20world').params).toEqual([
      { key: 'a', value: '1' },
      { key: 'b', value: 'hello world' },
    ])
  })

  test('buildUrlQuery assembles encoded URL with hash', () => {
    expect(buildUrlQuery('https://i.arimuraromi.com/s', '#end', [{ key: 'q', value: '工具' }])).toBe(
      'https://i.arimuraromi.com/s?q=%E5%B7%A5%E5%85%B7#end',
    )
  })
})
