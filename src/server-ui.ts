/// <reference types="effect/ui/html/HtmlServerViteDocument" />

/* oxlint-disable rules/no-effect-subpath-import -- Effect publishes the HTTP SSR host as a dedicated entry point. */
import { Array } from 'effect'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'
import { document } from 'virtual:effect/ui/document'
import { DocsApp } from './app-ui.ts'
import { DocsRoutes, isDocumentPath } from './routes.ts'

const INTERNAL_ERROR = 500
const OK = 200
const NOT_FOUND = 404

// The Vite host accepts an explicit empty list when every page is rendered on demand.
export const prerender: string[] = []

// oxlint-disable-next-line import/no-default-export -- Effect's Vite server host loads the registered routes as its default.
export default layerHttp(DocsApp, {
  base: import.meta.env.BASE_URL,
  document,
  routes: DocsRoutes,
  status: (route, rendered) => {
    if (Array.isReadonlyArrayNonEmpty(rendered.failures)) {
      return INTERNAL_ERROR
    }
    return isDocumentPath(DocsRoutes.printPath(route)) ? OK : NOT_FOUND
  },
})
