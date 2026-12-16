import { describe, expect, test } from 'bun:test'
import { BEAUTY_IMAGE_LIST, filterBeautyImages, pickShuffledBatch, resolveBeautyUrl } from '@/core/beautyGallery'

describe('beautyGallery', () => {
  test('parses beautyimg.txt into 3614 valid HTTPS image items', () => {
    expect(BEAUTY_IMAGE_LIST.length).toBe(3614)
    expect(BEAUTY_IMAGE_LIST.every((item) => item.url.startsWith('https://'))).toBe(true)
  })

  test('resolves both direct URLs and chaoxing hashes', () => {
    const hashItem = resolveBeautyUrl('408aff9bfd5ce5789c51d10f73da78d5')
    expect(hashItem?.url).toBe('https://p.ananas.chaoxing.com/star3/origin/408aff9bfd5ce5789c51d10f73da78d5.png')
    expect(hashItem?.source).toBe('chaoxing')

    const urlItem = resolveBeautyUrl('https://gw.alicdn.com/tfscom/tuitui/demo.jpg')
    expect(urlItem?.url).toBe('https://gw.alicdn.com/tfscom/tuitui/demo.jpg')
    expect(urlItem?.source).toBe('alicdn')
  })

  test('filters by source and picks unique shuffled batches', () => {
    const alicdn = filterBeautyImages(BEAUTY_IMAGE_LIST, 'alicdn')
    const chaoxing = filterBeautyImages(BEAUTY_IMAGE_LIST, 'chaoxing')
    expect(alicdn.length + chaoxing.length).toBe(BEAUTY_IMAGE_LIST.length)

    const batch = pickShuffledBatch(BEAUTY_IMAGE_LIST, 24)
    expect(batch.length).toBe(24)
    expect(new Set(batch.map((item) => item.id)).size).toBe(24)
  })
})
