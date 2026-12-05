/* oxlint-disable rules/no-effect-subpath-import -- Effect publishes its HTML SSR host through dedicated entry points. */
import { Array } from 'effect'
import { HtmlServer } from 'effect/ui/html'
import { layerHttp } from 'effect/ui/html/HtmlServerHttp'
// oxlint-disable-next-line import/no-relative-parent-imports -- The client build must precede bundling its generated document.
import template from '../dist/client/index.html?raw'
import { DocsApp } from './app-ui.ts'
import { DocsRoutes, isDocumentPath } from './routes.ts'

const INTERNAL_ERROR = 500
const OK = 200
const NOT_FOUND = 404

export const pages = layerHttp(DocsApp, {
  document: (page) => HtmlServer.document(template, page),
  routes: DocsRoutes,
  status: (route, rendered) => {
    if (Array.isReadonlyArrayNonEmpty(rendered.failures)) {
      return INTERNAL_ERROR
    }
    return isDocumentPath(DocsRoutes.printPath(route)) ? OK : NOT_FOUND
  },
})
