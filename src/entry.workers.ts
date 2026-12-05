/* oxlint-disable rules/no-effect-subpath-import -- Effect publishes its HTML SSR host through dedicated entry points. */
import * as Cloudflare from '@alchemy.run/cloudflare'
import { WorkerEnvironment } from 'alchemy/Workers/WorkerEnvironment'
import { Effect, Layer, Predicate } from 'effect'
import { HttpRouter, HttpServerRequest, HttpServerResponse } from 'effect/http'
import { retiredRuleLocation } from './redirects.ts'
import { responseCache } from './response-cache.ts'
import { pages } from './worker-pages.ts'

const INTERNAL_ERROR = 500
const PERMANENT_REDIRECT = 308

const assets = HttpRouter.add(
  'GET',
  '/assets/*',
  Effect.gen(function* () {
    const env = yield* WorkerEnvironment
    const request = yield* HttpServerRequest.HttpServerRequest
    const webRequest = yield* HttpServerRequest.toWeb(request).pipe(Effect.orDie)
    const binding: unknown = env['ASSETS']
    const fetch = Predicate.isObject(binding) ? binding['fetch'] : undefined
    if (!Predicate.isFunction(fetch)) {
      return HttpServerResponse.empty({ status: INTERNAL_ERROR })
    }
    const response = yield* Effect.promise(async (): Promise<unknown> => {
      const result: unknown = await fetch.call(binding, webRequest)
      return result
    })
    return response instanceof Response
      ? HttpServerResponse.fromWeb(response)
      : HttpServerResponse.empty({ status: INTERNAL_ERROR })
  }),
)

// oxlint-disable-next-line import/no-default-export -- Alchemy discovers its Worker through this export.
export default Cloudflare.Worker(
  'Docs',
  {
    // oxlint-disable-next-line node/no-process-env, eslint/no-undef -- Alchemy reads the stage during planning.
    ...(process.env['ALCHEMY_STAGE'] === 'production'
      ? { domain: { name: 'oxlint.totto2727.dev', zoneName: 'totto2727.dev' } }
      : {}),
    assets: { directory: './dist/client', htmlHandling: 'none', notFoundHandling: 'none', runWorkerFirst: true },
    cache: { enabled: true },
    compatibility: { date: '2026-09-01', flags: ['nodejs_compat'] },
    dev: { port: 1339 },
    main: import.meta.url,
    vite: { viteEnvironments: { entry: 'worker' } },
  },
  Effect.gen(function* () {
    const handler = yield* HttpRouter.toHttpEffect(Layer.merge(assets, pages))
    return {
      fetch: Effect.gen(function* () {
        const request = yield* HttpServerRequest.HttpServerRequest
        const location = retiredRuleLocation(request.method, new URL(request.url, 'https://oxlint.local'))
        if (Predicate.isNotNullish(location)) {
          return HttpServerResponse.redirect(location, { status: PERMANENT_REDIRECT })
        }
        return yield* handler.pipe(responseCache)
      }),
    }
  }),
)
