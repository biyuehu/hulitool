import { describe, expect, test } from 'bun:test'
import { optimizeSvg } from '@/core/svg'

describe('svg', () => {
  test('optimizeSvg strips comments, metadata, scripts, and event handlers', () => {
    const input =
      '<!-- c --><svg xmlns="http://www.w3.org/2000/svg" onclick="alert(1)"><metadata>m</metadata><script>x()</script><circle r="10"/></svg>'
    const res = optimizeSvg(input)
    if (!res.ok) throw new Error('expected valid svg')
    expect(res.svg).toBe('<svg xmlns="http://www.w3.org/2000/svg"><circle r="10"/></svg>')
    expect(res.savedPercent).toBeGreaterThan(0)
  })

  test('optimizeSvg rejects empty or non-svg input', () => {
    expect(optimizeSvg('').ok).toBe(false)
    expect(optimizeSvg('<div>hi</div>').ok).toBe(false)
  })
})
