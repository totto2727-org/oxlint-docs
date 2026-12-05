/* oxlint-disable rules/no-effect-subpath-import -- Effect publishes server rendering through this entry point. */
import { Effect } from 'effect'
import { Router } from 'effect/ui'
import { HtmlServer } from 'effect/ui/html'
import { describe, expect, test } from 'vite-plus/test'
import { DocsApp } from './app-ui.ts'
import { catalog } from './content/catalog.ts'
import { localizedPath } from './content/locale.ts'
import { DocsRoutes } from './routes.ts'

// oxlint-disable-next-line typescript/explicit-function-return-type -- The renderer's model type is inferred from the component.
const render = async (url: string) =>
  HtmlServer.renderToHtml(DocsApp, Router.props(DocsRoutes)).pipe(
    Effect.provide(Router.static({ routes: DocsRoutes, url })),
    Effect.runPromise,
  )

describe('native docs application', () => {
  test.each((['en', 'ja'] as const).flatMap((locale) => catalog(locale).map((page) => ({ locale, page }))))(
    'renders $locale $page.slug with its recorded anchors',
    async ({ locale, page }) => {
      const result = await render(localizedPath(page.slug, locale))
      expect(result.failures).toStrictEqual([])
      expect(page.headings.filter((heading) => !result.html.includes(`id="${heading.id}"`))).toStrictEqual([])
    },
  )

  test('renders an English guide with navigation, content and anchors', async () => {
    const result = await render('/en/guide/getting-started')
    expect(result.failures).toStrictEqual([])
    expect(result.html).toContain('href="/en/rules/no-let"')
    expect(result.html).toContain('id="install"')
    expect(result.html).toContain('Install')
    expect(result.head).toContain('Getting started')
  })
})
