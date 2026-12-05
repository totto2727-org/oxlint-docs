import { describe, expect, test } from 'vite-plus/test'
import { retiredRuleLocation } from './redirects.ts'

describe('retired documentation URLs', () => {
  test.each([
    ['GET', '/rules/no-js-extension-imports?from=old', '/presets/effect?from=old#official-effect'],
    ['HEAD', '/en/rules/force-ts-extension?from=old', '/en/rules/consistent-import-extension?from=old'],
    ['GET', '/ja/rules/no-raw-hono-create-middleware/', '/ja#rules'],
  ])('redirects %s %s to %s', (method, path, expected) => {
    expect(retiredRuleLocation(method, new URL(path, 'https://docs.example'))).toBe(expected)
  })

  test.each([
    ['POST', '/en/rules/force-ts-extension'],
    ['GET', '/en/rules/force-ts-extension-extra'],
    ['GET', '/en/rules/force-ts-extension/nested'],
  ])('does not redirect %s %s', (method, path) => {
    expect(retiredRuleLocation(method, new URL(path, 'https://docs.example'))).toBeUndefined()
  })
})
