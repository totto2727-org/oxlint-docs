/* oxlint-disable rules/no-effect-subpath-import, unicorn/max-nested-calls -- Effect's HTML builder mirrors the document tree. */
import { Option, Predicate, Schema } from 'effect'
import { Head, Router, UiSchema } from 'effect/ui'
import { Html, HtmlHead, Markdown, MarkdownParser } from 'effect/ui/html'
import { docsShell } from './components/docs-shell-ui.ts'
import { documentLocale, localizeDocumentLink } from './content/locale.ts'
import { documentData, documentNavigation } from './content/page-data.ts'
import { DocsRoutes } from './routes.ts'

const Message = UiSchema.TaggedEnum({
  Close: {},
  Navigate: { route: DocsRoutes },
  Open: {},
  Search: { query: Schema.String },
})

export const DocsApp = Html.component({
  message: Message,
  model: Schema.Struct({ mobileOpen: Schema.Boolean, query: Schema.String, route: DocsRoutes }),
  name: 'OxlintDocs',
  props: Schema.Struct({ route: DocsRoutes }),
}).make({
  head: ({ model }) => {
    const path = DocsRoutes.printPath(model.route)
    const data = documentData(path)
    const title = Option.isSome(data) ? data.value.page.title : 'Page not found'
    return [Head.title(`${title} | @totto2727/oxlint`), HtmlHead.lang(documentLocale(path))]
  },
  init: ({ props }) => ({ mobileOpen: false, query: '', route: props.route }),
  subscriptions: ({ model }) => [Router.subscription(DocsRoutes, model.route, (route) => Message.Navigate({ route }))],
  update: {
    Close: (state) => state.evolve({ mobileOpen: () => false }),
    Navigate: (state, { route }) => state.evolve({ mobileOpen: () => false, route: () => route }),
    Open: (state) => state.evolve({ mobileOpen: () => true }),
    Search: (state, { query }) => state.evolve({ query: () => query }),
  },
  // oxlint-disable-next-line eslint/max-statements -- The root brings route, page and shell state together.
  view: (html, model) => {
    const path = DocsRoutes.printPath(model.route)
    const locale = documentLocale(path)
    const data = documentData(path)
    if (Option.isNone(data)) {
      return html.main.children(html.h1.children(locale === 'en' ? 'Page not found' : 'ページが見つかりません'))
    }
    const { page, source } = data.value
    const prefixed = /^\/(?:en|ja)(?:\/|$)/u.test(path)
    const navigation = documentNavigation(locale, prefixed)
    const current = navigation.find((item) => item.slug === path) ?? page
    const markdown = MarkdownParser.parseMarkdown(
      source.replaceAll(/^(?<title>#{1,6}\s+.*?)\s+\{#[^}]+\}\s*$/gmu, '$<title>'),
    )
    return docsShell(html, {
      content: html.article.class('prose prose-neutral max-w-none dark:prose-invert').children(
        html.header.children(
          html.p.children(page.section),
          html.h1.children(page.title),
          html.p.children(page.description),
        ),
        Markdown.view(html, markdown, {
          views: {
            Heading: (builder, heading, content) => {
              const label = heading.content
                .map((part) =>
                  Predicate.isTagged(part, 'Text') || Predicate.isTagged(part, 'InlineCode') ? part.value : '',
                )
                .join('')
              const id = page.headings.find((item) => item.title === label)?.id
              // oxlint-disable-next-line typescript/no-unsafe-type-assertion -- All heading builders have the same attribute and children APIs.
              const tag = builder[`h${heading.level}`] as typeof builder.h1
              return tag.attr('id', id).children(content)
            },
            Link: (builder, link, content) =>
              builder.a.attr('href', prefixed ? localizeDocumentLink(link.url, locale) : link.url).children(content),
          },
        }),
      ),
      current,
      headings: page.headings,
      locale,
      mobileOpen: model.mobileOpen,
      navigation,
      onClose: Message.Close(),
      onOpen: Message.Open(),
      onQuery: (query) => Message.Search({ query }),
      query: model.query,
    })
  },
})
