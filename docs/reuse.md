# Documentation reuse

## Baseline

The original site reused components and cache behavior from [Effront](https://github.com/totto2727-org/effront), `app/docs` at `b561905cd773363a8d834ecf1a8279d551eee379`.
See [third-party notices](../THIRD-PARTY-NOTICES.md) for attribution.
This independent application no longer uses Effront or React runtime packages.
The migration changes application runtime code and does not change upstream Effront runtime source.

## Current architecture

The application uses Effect UI for routes, server rendering, hydration and interactive navigation.
`src/content/compiled-content-plugin.ts` compiles authored Markdown at build time.
The browser and Worker consume the resulting documents without reading source files or invoking Git at request time.
`src/entry.workers.ts` declares the Cloudflare Worker and `src/worker-pages.ts` handles HTML rendering.
The official Alchemy Cloudflare integration builds and hosts the Worker and static assets.
The Vite build runs the client before the Worker so server rendering can reference the generated asset entry.

The optional shared Effect UI Vite and Alchemy integration packages are not published yet.
This app uses the public Effect and Alchemy APIs directly and has no dependency on local links or unpublished tarballs.
A separate isolated packed-consumer check exercised the shared packages, but publication is separate from this application migration.

## Content and operations

The site maintains English and Japanese guides, presets and local rule references in `src/content/`.
Routes and navigation are explicit and missing pages return 404.
Retired rule URLs redirect to the relevant localized reference while retaining the query string.
The site uses independent `oxlint-docs` Alchemy state and the production-only domain `oxlint.totto2727.dev`.
Do not deploy or change cloud resources without authorization.

## Response cache

`src/response-cache.ts` retains the public response-cache policy and its tests.
Public GET responses with status 200 and an eligible content type are cached only when the Accept header permits that representation.
Negotiator handles media ranges, quality values and precedence.
Other methods, statuses and unsupported response types remain outside the public policy.
The policy preserves `Vary: Accept` and does not alter response bodies.
Local workerd tests validate origin headers, not CDN cache hits.
The policy also applies to requests with cookies or authorization headers, so do not add personalized content behind it.
