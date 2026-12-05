/* oxlint-disable rules/no-effect-subpath-import -- Effect's Markdown compiler is available at its HTML build-time entry point. */
import { Markdown, MarkdownParser } from 'effect/ui/html'
import type { Plugin } from 'vite-plus'
import { documents } from './documents.ts'

const moduleId = 'virtual:docs/compiled-content'
const resolvedId = `\0${moduleId}`

export const compiledContent = (): Plugin => ({
  load: (id) => {
    if (id !== resolvedId) {
      // oxlint-disable-next-line unicorn/no-null -- Vite uses null to decline a virtual module.
      return null
    }
    const content = Object.fromEntries(
      (['ja', 'en'] as const).map((locale) => [
        locale,
        Object.fromEntries(
          Object.entries(documents(locale)).map(([path, source]) => [
            path,
            Markdown.encodeDocument(
              MarkdownParser.parseMarkdown(
                source.replaceAll(/^(?<title>#{1,6}\s+.*?)\s+\{#[^}]+\}\s*$/gmu, '$<title>'),
              ),
            ),
          ]),
        ),
      ]),
    )
    return `export const content = ${JSON.stringify(content)}`
  },
  name: 'docs-compiled-content',
  resolveId: (id) => (id === moduleId ? resolvedId : undefined),
})
