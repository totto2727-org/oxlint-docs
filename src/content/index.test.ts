import { presetRuleNames } from '@totto2727/oxlint'
import { describe, expect, test } from 'vite-plus/test'
import { catalog } from './catalog.ts'
import { localizedPath } from './locale.ts'
import { documentNavigation } from './page-data.ts'
import { externalEffectRuleNames, retiredRuleRedirects } from './policies.ts'
import { ruleArticles } from './rules.ts'

const byName = (left: string, right: string): number => left.localeCompare(right)

describe('documentation catalog', () => {
  test('documents exactly the installed preset rules', () => {
    const documented = [...ruleArticles.map(({ name }) => name), ...externalEffectRuleNames]
    expect(documented.toSorted(byName)).toStrictEqual(presetRuleNames.toSorted(byName))
  })

  test.each(['en', 'ja'] as const)('hides retired articles from %s navigation', (locale) => {
    const removedPaths = new Set([...retiredRuleRedirects.keys()].map((path) => localizedPath(path, locale)))
    expect(documentNavigation(locale, true).some(({ slug }) => removedPaths.has(slug))).toBe(false)
    expect(documentNavigation(locale, true)).toHaveLength(catalog(locale).length)
  })
})
