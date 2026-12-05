import { Option } from 'effect'
import { describe, expect, test } from 'vite-plus/test'
import { catalog } from './catalog.ts'
import { localizedPath } from './locale.ts'
import { documentData, documentNavigation } from './page-data.ts'

describe('documentation page data', () => {
  test.each(['ja', 'en'] as const)('resolves all %s documents and localized navigation', (locale) => {
    const paths = catalog(locale).map(({ slug }) => localizedPath(slug, locale))
    expect(paths.filter((path) => Option.isNone(documentData(path)))).toStrictEqual([])
    expect(documentNavigation(locale, true).map(({ slug }) => slug)).toStrictEqual(paths)
  })

  test('rejects unknown content', () => {
    expect(Option.isNone(documentData('/en/rules/nonexistent'))).toBe(true)
  })
})
