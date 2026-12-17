import { describe, expect, test } from 'bun:test'
import {
  normalizeHttpsUrl,
  parseBiliVideoId,
  parseBiliViewResponse,
  parseCloudSearchResponse,
  parseNeteaseQuery,
  parseSongDetailResponse,
} from '@/core/mediaCover'

describe('mediaCover', () => {
  test('parses Bilibili BV/AV IDs from plain IDs and URLs', () => {
    expect(parseBiliVideoId('BV17x411w7KC')).toEqual({ kind: 'bvid', value: 'BV17x411w7KC' })
    expect(parseBiliVideoId('https://www.bilibili.com/video/BV17x411w7KC/?spm_id_from=333')).toEqual({
      kind: 'bvid',
      value: 'BV17x411w7KC',
    })
    expect(parseBiliVideoId('av170001')).toEqual({ kind: 'aid', value: '170001' })
    expect(parseBiliVideoId('invalid')).toBeNull()
  })

  test('parses NetEase IDs, song URLs, and song name keywords', () => {
    expect(parseNeteaseQuery('186016')).toEqual({ kind: 'id', id: '186016' })
    expect(parseNeteaseQuery('https://music.163.com/#/song?id=186016')).toEqual({ kind: 'id', id: '186016' })
    expect(parseNeteaseQuery('晴天')).toEqual({ kind: 'search', keyword: '晴天' })
    expect(parseNeteaseQuery('   ')).toBeNull()
  })

  test('normalizes http cover URLs and validates Bilibili & NetEase payloads', () => {
    expect(normalizeHttpsUrl('http://i1.hdslb.com/bfs/archive/demo.jpg')).toBe(
      'https://i1.hdslb.com/bfs/archive/demo.jpg',
    )
    const bili = parseBiliViewResponse({
      code: 0,
      message: 'OK',
      data: {
        bvid: 'BV17x411w7KC',
        aid: 170001,
        pic: 'http://i2.hdslb.com/bfs/archive/demo.jpg',
        title: 'Demo',
        desc: 'Desc',
        owner: { name: 'UP' },
      },
    })
    expect(bili.cover).toBe('https://i2.hdslb.com/bfs/archive/demo.jpg')

    const searched = parseCloudSearchResponse({
      result: {
        songs: [
          {
            id: 186016,
            name: '晴天',
            ar: [{ name: '周杰伦' }],
            al: { name: '叶惠美', picUrl: 'http://p1.music.126.net/demo.jpg' },
          },
        ],
      },
    })
    expect(searched[0].pic).toBe('https://p1.music.126.net/demo.jpg')
    expect(searched[0].artists).toEqual(['周杰伦'])

    const detailed = parseSongDetailResponse({
      songs: [
        {
          id: 186016,
          name: '晴天',
          artists: [{ name: '周杰伦' }],
          album: { name: '叶惠美', picUrl: 'https://p1.music.126.net/demo.jpg' },
        },
      ],
    })
    expect(detailed[0].album).toBe('叶惠美')
  })
})
