import { expect, test } from '@playwright/test'
// oxlint-disable-next-line import/no-relative-parent-imports -- Verify the shipped policy data against rendered documentation.
import { effectRuleSource, externalEffectRuleNames } from '../src/content/policies.ts'
// oxlint-disable-next-line import/no-relative-parent-imports -- Verify that each authored rule article has a working route.
import { ruleArticles } from '../src/content/rules.ts'

const redirects = new Map([
  ...[...externalEffectRuleNames, 'no-js-extension-imports'].map((name): [string, string] => [
    name,
    '/presets/effect#official-effect',
  ]),
  ['force-ts-extension', '/rules/consistent-import-extension'],
  ['no-error-cause-option', '/rules/no-optional-error-cause'],
  ['no-option-tag-comparison', '/rules/no-direct-tag-access'],
  ['no-raw-hono-create-middleware', '/#rules'],
])

const localRuleCount = 38
const typeScriptRuleCount = 12
const effectRuleCount = 26

const locales = ['en', 'ja'] as const
const status = { ok: 200, permanentRedirect: 308, notFound: 404 }
const presetCount = 2
const absentCount = 0

locales.forEach((locale) => {
  test(`getting started shows the npm install route in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/guide/getting-started`)
    const article = page.locator('article')
    await expect(article.locator('#install')).toBeVisible()
    await expect(article).toContainText('npm install --save-dev @totto2727/oxlint oxlint')
    await expect(article).toContainText('npm exec -- oxlint --config .oxlintrc.mjs src')
    await expect(article).not.toContainText('.tgz')
    await expect(article).not.toContainText('npm pack')
  })
  ruleArticles.forEach((rule) => {
    test(`renders the authored ${rule.name} rule and anchors in ${locale}`, async ({ request }) => {
      const response = await request.get(`/${locale}/rules/${rule.name}`, { headers: { Accept: 'text/html' } })
      expect(response.status()).toBe(status.ok)
      const body = await response.text()
      expect(body).toContain(`lang="${locale}"`)
      expect(body).toContain(`data-doc-page="/${locale}/rules/${rule.name}"`)
      const anchors = ['purpose', 'options', 'invalid', 'valid', 'fixes', 'source']
      expect(anchors.filter((id) => !body.includes(`id="${id}"`))).toEqual([])
      expect(body).toContain('data-code-block')
      expect(body).not.toContain('architecture-baseline')
    })
  })
  test(`shared rules show native policy and React examples in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/presets/typescript`)
    const article = page.locator('article')
    await expect(article.locator('#function-style')).toBeVisible()
    await expect(article).toContainText('eslint/no-undef')
    await expect(article).toContainText('TS2304')
    await expect(article).toContainText('eslint/sort-keys')
    await expect(article).toContainText('Class Variance Authority')
    await expect(article).toContainText('import/unambiguous')
    await expect(article).toContainText('**/*.d.ts')
    await expect(article).toContainText('TS2307')
    await expect(article).toContainText('namedComponents')
    await expect(article).toContainText('unnamedComponents')
  })
  test(`React examples render in ${locale}`, async ({ page }) => {
    await page.goto(`/${locale}/presets/typescript`)
    const blocks = page.locator('article [data-code-block]')
    const callback = blocks.filter({ hasText: 'const onSave' })
    await expect(callback).toContainText('void save().catch(reportFailure)')
    await expect(callback).toContainText('return true')
    const example = blocks.filter({ hasText: 'function formatName' })
    await expect(example).toContainText('function formatName')
    await expect(example).toContainText('const Card = ()')
    await expect(example).toContainText('React.memo(()')
    await expect(example).toContainText('React.forwardRef')
  })

  test(`Rules and Presets are separate in the actual ${locale} navigation`, async ({ page }) => {
    await page.goto(`/${locale}`)
    const sidebar = page.locator('[data-slot="sidebar-content"]')
    const rules = sidebar.getByRole('list', { exact: true, name: 'Rules' })
    const presets = sidebar.getByRole('list', { exact: true, name: 'Presets' })
    await expect(rules.getByRole('link')).toHaveCount(localRuleCount)
    await expect(presets.getByRole('link')).toHaveCount(presetCount)
    await expect(rules.getByRole('list', { exact: true, name: 'TypeScript' }).getByRole('link')).toHaveCount(
      typeScriptRuleCount,
    )
    await expect(rules.getByRole('list', { exact: true, name: 'Effect' }).getByRole('link')).toHaveCount(
      effectRuleCount,
    )
    const externalLinks = externalEffectRuleNames.map((name) => `a[href="/${locale}/rules/${name}"]`).join(',')
    await expect(sidebar.locator(externalLinks)).toHaveCount(absentCount)
    await presets
      .getByRole('link', { exact: true, name: locale === 'en' ? 'Effect tracing' : 'Effect のトレース' })
      .click()
    await expect(page).toHaveURL(`/${locale}/presets/effect`)
    await expect(page.locator('#official-effect')).toHaveText(
      locale === 'en' ? 'Rules from Effect' : 'Effect 由来のルール',
    )
    const article = page.locator('article')
    await expect(article.locator(`a[href="${effectRuleSource}"]`)).toBeVisible()
    await expect(article).toContainText('MIT')
    await expect(article).toContainText('no-js-extension-imports')
    await Promise.all(externalEffectRuleNames.map(async (name) => expect(article).toContainText(`rules/${name}`)))
    await expect(article.locator('#invalid, #valid, #options')).toHaveCount(absentCount)
    await expect(article.locator('#included')).toHaveText(locale === 'en' ? 'Custom rules' : '独自ルール')
  })
})

const prefixes = ['', '/en', '/ja']
const acceptTypes = ['text/html', 'text/x-component']
const methods = ['GET', 'HEAD']
prefixes.forEach((prefix) => {
  acceptTypes.forEach((accept) => {
    redirects.forEach((target, name) => {
      test(`redirects retired ${name} under ${prefix || 'default locale'} for ${accept}`, async ({ request }) => {
        const destination = new URL(target, 'https://oxlint.local')
        const path = destination.pathname === '/' ? prefix || '/' : `${prefix}${destination.pathname}`
        const results = await Promise.all(
          methods.map(async (method) => {
            const response = await request.fetch(`${prefix}/rules/${name}?from=bookmark`, {
              headers: { Accept: accept },
              maxRedirects: 0,
              method,
            })
            const body = await response.body()
            return {
              status: response.status(),
              location: response.headers()['location'],
              length: body.length,
            }
          }),
        )
        const expected = {
          status: status.permanentRedirect,
          location: `${path}?from=bookmark${destination.hash}`,
          length: 0,
        }
        expect(results).toEqual(methods.map(() => expected))
      })
    })
  })
})

test('retired URL navigation lands at external provenance instead of rule details', async ({ page, request }) => {
  await page.goto('/en/rules/no-js-extension-imports?from=bookmark')
  await expect(page).toHaveURL('/en/presets/effect?from=bookmark#official-effect')
  await expect(page.locator('#official-effect')).toBeVisible()
  const paths = ['/en/rules/no-js-extension-imports-extra', '/en/rules/no-js-extension-imports/nested']
  const statuses = await Promise.all(
    paths.map(async (path) => {
      const response = await request.get(path, { maxRedirects: 0 })
      return response.status()
    }),
  )
  expect(statuses).toEqual(paths.map(() => status.notFound))
  const post = await request.post('/en/rules/no-js-extension-imports', { maxRedirects: 0 })
  expect(post.status()).not.toBe(status.permanentRedirect)
})

test('preserves shell state across client navigation and switches article language', async ({ page }) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  await page.goto('/en')
  await expect(page.locator('h1')).toHaveText('Overview')
  await expect(page.locator('aside').first()).toBeVisible()
  const input = page.getByPlaceholder('Search guides')
  await expect(async () => {
    await input.fill('')
    await input.fill('extension')
    await expect(page.locator('[data-slot="sidebar-content"] a[href="/en/rules/no-let"]')).toHaveCount(absentCount, {
      timeout: 300,
    })
  }).toPass({ timeout: 5000 })
  await page
    .locator('[data-slot="sidebar-content"] a')
    .filter({ hasText: /^require-import-extension$/u })
    .click()
  await expect(page.locator('h1')).toHaveText('require-import-extension')
  await expect(input).toHaveValue('extension')
  await expect(page.locator('#options')).toBeVisible()
  await page.getByRole('link', { exact: true, name: '日本語' }).click()
  await expect(page).toHaveURL('/ja/rules/require-import-extension')
  await expect(page.locator('#purpose')).toHaveText('目的と動作')
  await expect(page.locator('html')).toHaveAttribute('lang', 'ja')
  expect(errors).toEqual([])
})

test('serves navigable articles without JavaScript', async ({ browser, baseURL }) => {
  const context = await browser.newContext({ baseURL, javaScriptEnabled: false })
  const page = await context.newPage()
  await page.goto('/en/presets/typescript')
  await expect(page.locator('noscript a[href="/en/rules/no-let"]')).toBeVisible()
  await expect(page.locator('#baseline')).toHaveText('Oxlint rules')
  await expect(page.locator('article')).toContainText('They add Vitest rules only')
  await expect(page.locator('#included')).toBeVisible()
  await context.close()
})

test('keeps styles and mobile navigation usable', async ({ page }) => {
  await page.setViewportSize({ height: 844, width: 390 })
  await page.goto('/en/rules/no-node-imports')
  await expect(page.locator('html')).toHaveClass('dark')
  await expect(page.locator('body')).toHaveCSS('background-color', 'oklch(0.19 0.012 75)')
  const mobileSearch = page.getByRole('dialog').getByPlaceholder('Search guides')
  await expect(async () => {
    if (!(await mobileSearch.isVisible())) {
      await page.getByRole('button', { name: 'Toggle Sidebar' }).click()
    }
    await expect(mobileSearch).toBeVisible({ timeout: 300 })
  }).toPass({ timeout: 5000 })
  await mobileSearch.fill('no-let')
  await page.getByRole('dialog').getByRole('link', { exact: true, name: 'no-let' }).click()
  await expect(page.locator('h1')).toHaveText('no-let')
})
