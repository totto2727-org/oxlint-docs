import { Option, Schema } from 'effect'
import { Route } from 'effect/ui'
import { catalog } from './content/catalog.ts'
import { localizedPath } from './content/locale.ts'

const Locale = Schema.Literals(['en', 'ja'])
const Section = Schema.Literals(['guide', 'presets', 'rules'])

export const DocsRoutes = Route.union({
  Article: Route.make('/:section/:slug', { params: { section: Section, slug: Schema.String } }),
  Home: Route.make('/'),
  LocalizedArticle: Route.make('/:locale/:section/:slug', {
    params: { locale: Locale, section: Section, slug: Schema.String },
  }),
  LocalizedHome: Route.make('/:locale', { params: { locale: Locale } }),
  NotFound: Route.make('/*'),
})

const knownPaths = new Set([
  ...catalog('ja').map(({ slug }) => slug),
  ...(['en', 'ja'] as const).flatMap((locale) => catalog(locale).map(({ slug }) => localizedPath(slug, locale))),
])

// A syntactically valid article path is not necessarily an authored page.
export const isDocumentPath = (path: string): boolean => knownPaths.has(path.replace(/\/+$/u, '') || '/')

export const documentRoute = (path: string): Option.Option<typeof DocsRoutes.Type> => {
  if (!isDocumentPath(path)) {
    return Option.none()
  }
  return DocsRoutes.parse(path)
}
