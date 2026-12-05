/* oxlint-disable rules/no-effect-subpath-import -- Effect exposes its HTML renderer at this entry point. */
import { Effect, Schema } from 'effect'
import { Html, HtmlServer } from 'effect/ui/html'
import { describe, expect, test } from 'vite-plus/test'
import { docsShell } from './docs-shell-ui.ts'

const current = { section: 'Getting started' as const, slug: '/en/guide', title: 'Guide' }
const other = { group: 'Style', section: 'Rules' as const, slug: '/en/rules/example', title: 'Example rule' }

const Shell = Html.component({ message: Schema.String, model: Schema.String, name: 'DocsShellTest' }).make({
  init: () => '',
  update: ({ model }) => model,
  view: (html, query) =>
    docsShell(html, {
      content: html.article.children('Article body'),
      current,
      headings: [{ id: 'usage', title: 'Usage' }],
      locale: 'en',
      mobileOpen: false,
      navigation: [current, other],
      onClose: 'close',
      onOpen: 'open',
      onQuery: (value) => value,
      query,
    }),
})

describe('native documentation shell', () => {
  test('renders accessible navigation and article content on the server', async () => {
    // oxlint-disable-next-line rules/no-effect-runtime-run -- This test is the renderer's execution boundary.
    const result = await Effect.runPromise(HtmlServer.renderToHtml(Shell, {}))
    expect(result.html).toContain('Article body')
    expect(result.html).toContain('href="/en/rules/example"')
    expect(result.html).toContain('href="#usage"')
    expect(result.html).toContain('aria-current="page"')
    expect(result.html).toContain('Close navigation')
  })
})
