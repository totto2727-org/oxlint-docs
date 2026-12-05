import { Option } from 'effect'
import { describe, expect, test } from 'vite-plus/test'
import { catalog } from './content/catalog.ts'
import { localizedPath } from './content/locale.ts'
import { DocsRoutes, documentRoute, isDocumentPath } from './routes.ts'

const isUnmatched = (path: string): boolean => {
  const route = documentRoute(path)
  return Option.isNone(route) || DocsRoutes.guards.NotFound(route.value) || DocsRoutes.printPath(route.value) !== path
}

describe('effect UI documentation routes', () => {
  test.each(['en', 'ja'] as const)('matches every authored %s page', (locale) => {
    const paths = catalog(locale).map(({ slug }) => localizedPath(slug, locale))
    expect(paths.filter((path) => isUnmatched(path))).toStrictEqual([])
  })

  test('matches every unprefixed Japanese page', () => {
    expect(catalog('ja').filter(({ slug }) => isUnmatched(slug))).toStrictEqual([])
  })

  test.each(['/en/rules/not-a-rule', '/rules/no-let/nested', '/fr', '/en/rules/no-let-extra'])(
    'rejects an unauthored path %s',
    (path) => {
      expect(isDocumentPath(path)).toBe(false)
      expect(Option.isNone(documentRoute(path))).toBe(true)
    },
  )

  test('preserves a recognized article path in the route value', () => {
    const route = documentRoute('/en/rules/no-let')
    expect(Option.map(route, DocsRoutes.printPath)).toStrictEqual(Option.some('/en/rules/no-let'))
  })
})
