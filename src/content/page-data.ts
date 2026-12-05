/* oxlint-disable rules/no-effect-subpath-import -- Effect exposes its Markdown document decoder through this entry point. */
import { Option, Predicate } from 'effect'
import { catalog } from './catalog.ts'
import { Markdown } from 'effect/ui/html'
import { content as compiled } from 'virtual:docs/compiled-content'
import { documentLocale, documentPath, localizedPath } from './locale.ts'
import type { DocLocale } from './locale.ts'

export const documentNavigation = (locale: DocLocale, prefixed: boolean): ReturnType<typeof catalog> =>
  catalog(locale).map((page) => Object.assign(page, { slug: prefixed ? localizedPath(page.slug, locale) : page.slug }))

export const documentData = (
  pathname: string,
): Option.Option<{ page: ReturnType<typeof catalog>[number]; document: Markdown.Document }> => {
  const locale = documentLocale(pathname)
  const path = documentPath(pathname)
  const page = catalog(locale).find((item) => item.slug === path)
  if (Predicate.isNullish(page)) {
    return Option.none()
  }
  const encoded = compiled[locale][`${page.source.replace(/^\//u, '')}.md`]
  if (Predicate.isNullish(encoded)) {
    return Option.none()
  }
  return Option.some({ document: Markdown.decodeDocument(encoded), page })
}
