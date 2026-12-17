import { describe, expect, test } from 'bun:test'
import { parseLinuxCommandIndex, renderLinuxManMarkdown, searchLinuxCommands } from '@/core/linuxman'

describe('linuxman', () => {
  const sampleRaw = JSON.stringify({
    chmod: { n: 'chmod', p: '/chmod', d: '用来变更文件或目录的权限' },
    chown: { n: 'chown', p: '/chown', d: '改变文件或目录的所有者' },
    ls: { n: 'ls', p: '/ls', d: '显示目录内容列表' },
    lsof: { n: 'lsof', p: '/lsof', d: '列出当前系统打开文件的工具' },
  })

  test('parses and sorts linux-command index safely', () => {
    const entries = parseLinuxCommandIndex(sampleRaw)
    expect(entries.map((e) => e.name)).toEqual(['chmod', 'chown', 'ls', 'lsof'])
    expect(() => parseLinuxCommandIndex('{"bad": 123}')).toThrow()
  })

  test('ranks exact and prefix matches ahead of description matches', () => {
    const entries = parseLinuxCommandIndex(sampleRaw)
    expect(searchLinuxCommands(entries, 'ls').map((e) => e.name)).toEqual(['ls', 'lsof'])
    expect(searchLinuxCommands(entries, '权限').map((e) => e.name)).toEqual(['chmod'])
  })

  test('renders markdown safely with headings, lists, and code blocks', () => {
    const html = renderLinuxManMarkdown(
      'ls\n===\n\n## 语法\n\n```shell\nls -la <dir>\n```\n\n- 使用 `-a` 显示隐藏文件\n- 危险 <script>alert(1)</script>',
    )
    expect(html).toContain('<h1>ls</h1>')
    expect(html).toContain('<h2>语法</h2>')
    expect(html).toContain('<pre class="md-pre"><code>ls -la &lt;dir&gt;</code></pre>')
    expect(html).toContain('<code class="md-inline-code">-a</code>')
    expect(html).not.toContain('<script>')
  })
})
