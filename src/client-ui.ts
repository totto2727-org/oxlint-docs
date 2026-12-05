/* oxlint-disable rules/no-effect-subpath-import -- Effect publishes its browser host through the HTML entry point. */
import { Data, Effect, Layer, Predicate, Schema } from 'effect'
import { Router } from 'effect/ui'
import { BrowserRouter, HtmlHydrate } from 'effect/ui/html'
import { DocsApp } from './app-ui.ts'
import { DocsRoutes } from './routes.ts'
// oxlint-disable-next-line import/no-unassigned-import -- Vite includes the application stylesheet in its client output.
import './styles.css'

class MissingHydrationMarkup extends Data.TaggedError('MissingHydrationMarkup') {}
const decodeState = Schema.decodeEffect(Schema.fromJsonString(Schema.Record(Schema.String, Schema.Unknown)))

const hydrate = Effect.gen(function* () {
  const container = document.querySelector<HTMLElement>('#app')
  const stateJson = document.querySelector('#state')?.textContent
  if (Predicate.isNullish(container) || Predicate.isNullish(stateJson)) {
    return yield* Effect.fail(new MissingHydrationMarkup())
  }
  const state = yield* decodeState(stateJson)
  const root = yield* HtmlHydrate.hydrateEffect(DocsApp, Router.props(DocsRoutes), container, state)
  yield* root.adopted
  return yield* Effect.sync(() => {
    container.dataset['hydrated'] = ''
  })
})

Layer.effectDiscard(hydrate).pipe(
  Layer.provide(BrowserRouter.layer({ base: import.meta.env.BASE_URL, routes: DocsRoutes })),
  Layer.launch,
  Effect.runFork,
)
