import { describe, expect, test } from 'bun:test'
import {
  buildHoogleApiUrl,
  parseHoogleResponse,
  sanitizeHoogleDocsHtml,
  stripHoogleItemHtml,
} from '@/core/haskellHoogle'

describe('haskellHoogle', () => {
  test('strips HTML tags and decodes Haskell signature entities', () => {
    const raw = '<span class=name><s0>fmap</s0></span> :: Functor f =&gt; (a -&gt; b) -&gt; f a -&gt; f b'
    expect(stripHoogleItemHtml(raw)).toBe('fmap :: Functor f => (a -> b) -> f a -> f b')
  })

  test('builds Hoogle JSON API URL with encoded signature query', () => {
    expect(buildHoogleApiUrl('(a -> b) -> f a -> f b', 1, 20)).toBe(
      'https://hoogle.haskell.org/?mode=json&hoogle=(a%20-%3E%20b)%20-%3E%20f%20a%20-%3E%20f%20b&start=1&count=20',
    )
  })

  test('parses Hoogle payload and sanitizes Haddock docs HTML', () => {
    const entries = parseHoogleResponse([
      {
        item: '<span class=name><s0>fmap</s0></span> :: Functor f =&gt; (a -&gt; b) -&gt; f a -&gt; f b',
        docs: '<a>fmap</a> maps over <tt>f</tt><script>alert(1)</script>',
        type: '',
        url: 'https://hackage.haskell.org/package/base/docs/Prelude.html#v:fmap',
        module: { name: 'Prelude', url: 'https://hackage.haskell.org/package/base/docs/Prelude.html' },
        package: { name: 'base', url: 'https://hackage.haskell.org/package/base' },
      },
    ])
    expect(entries).toHaveLength(1)
    expect(entries[0].moduleName).toBe('Prelude')
    expect(entries[0].packageName).toBe('base')
    expect(entries[0].kind).toBe('value')
    expect(entries[0].docsHtml).toBe('<span class="hg-ref">fmap</span> maps over <tt>f</tt>')
    expect(sanitizeHoogleDocsHtml('<p onclick="x()">hi</p>')).toBe('<p>hi</p>')
  })
})
