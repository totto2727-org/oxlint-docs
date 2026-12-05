import tailwind from '@tailwindcss/vite'
import { generateIgnorePatterns } from '@totto2727/gitignore-patterns'
import preset from '@totto2727/oxlint/preset/application'
import { defineConfig } from 'vite-plus'
import { compiledContent } from './src/content/compiled-content-plugin.ts'

const ignorePatterns = await generateIgnorePatterns(new URL('.', import.meta.url))

// oxlint-disable-next-line import/no-default-export -- Vite loads the default export.
export default defineConfig({
  builder: {
    buildApp: async (builder) => {
      const { client, worker } = builder.environments
      if (!client || !worker) {
        // oxlint-disable-next-line rules/require-tagged-error -- Vite reports configuration errors at the build boundary.
        throw new Error('Client and Worker environments are required')
      }
      await builder.build(client)
      await builder.build(worker)
    },
  },
  environments: { client: { build: { outDir: 'dist/client' } } },
  fmt: {
    arrowParens: 'always',
    ignorePatterns,
    jsxSingleQuote: true,
    printWidth: 120,
    proseWrap: 'preserve',
    semi: false,
    singleQuote: true,
  },
  lint: {
    ...preset,
    env: { browser: true },
    ignorePatterns,
    options: { ...preset.options, typeCheck: true },
  },
  plugins: [compiledContent(), tailwind()],
  run: {
    tasks: {
      build: {
        cache: {
          input: [{ auto: true }, '!dist/**', '!tmp/**'],
          output: ['dist/**'],
        },
        command: 'vp build --config tests/vite.config.ts',
      },
      'build:production': {
        cache: {
          input: [{ auto: true }, '!dist/**', '!tmp/**'],
          output: ['dist/**'],
        },
        command: 'ALCHEMY_STAGE=production vp build',
      },
      check: 'vp check',
      ci: { command: '', dependsOn: ['check', 'test', 'build'] },
      deploy: { cache: false, command: 'ALCHEMY_STAGE=production alchemy deploy --stage production --yes --no-input' },
      'deploy:plan': { cache: false, command: 'ALCHEMY_STAGE=production alchemy plan --stage production --no-input' },
      dev: 'vp dev --config tests/vite.config.ts --host 127.0.0.1 --port 1339',
      fix: 'vp check --fix',
      preview: 'vp preview --config tests/vite.config.ts --host 127.0.0.1 --port 1339',
      test: 'vp test run',
      'test:browser': 'playwright test --config tests/playwright.config.ts',
    },
  },
  test: { dir: 'src' },
})
