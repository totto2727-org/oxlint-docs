/* oxlint-disable unicorn/max-nested-calls, eslint/max-lines-per-function -- The Effect UI builder mirrors the document tree. */
/* oxlint-disable rules/no-effect-subpath-import -- Effect 4.2 exposes its UI hosts and kit through these entry points. */
/* oxlint-disable import/no-relative-parent-imports -- The shell consumes the application's content contracts. */
import { Array, Predicate, String } from 'effect'
import { Button, Input } from 'effect/ui/kit'
import type { View } from 'effect/ui'
import type { Html } from 'effect/ui/html'
import type { DocLocale } from '../content/locale.ts'
import { localizedPath } from '../content/locale.ts'
import type { DocPage } from '../content/types.ts'

type NavigationItem = Pick<DocPage, 'group' | 'section' | 'slug' | 'title'>

export type ShellOptions<Msg> = Readonly<{
  current: NavigationItem
  navigation: NavigationItem[]
  headings: DocPage['headings']
  locale: DocLocale
  query: string
  mobileOpen: boolean
  onQuery: (query: string) => Msg
  onOpen: Msg
  onClose: Msg
  content: View.Content<Msg>
}>

const navigation = <Msg>(html: Html.H<Msg>, options: ShellOptions<Msg>): View.Content<Msg> => {
  const { current, locale, query } = options
  const filtered = options.navigation.filter((item) =>
    [item.section, item.group, item.title]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase()),
  )
  const sections = [...new Set(filtered.map((item) => item.section))]
  return html.div.class('flex h-full flex-col overflow-auto').children(
    html.div.class('border-b border-sidebar-border p-4').children(
      html.a
        .attr('href', localizedPath('/', locale))
        .class('block font-mono text-sm font-semibold')
        .children('@totto2727/oxlint'),
      html.label.class('mt-3 block').children(
        html.span.class('sr-only').children(locale === 'en' ? 'Filter guides' : 'ガイドを絞り込む'),
        Input(html, { onUpdate: ({ value }) => options.onQuery(value), props: { value: query } })
          .attr('placeholder', locale === 'en' ? 'Search guides' : 'ガイドを検索')
          .class('w-full rounded-md border border-sidebar-border bg-background px-3 py-2 text-sm'),
      ),
    ),
    html.div
      .attr('data-slot', 'sidebar-content')
      .class('flex-1 overflow-auto p-3')
      .children(
        sections.map((section) => {
          const items = filtered.filter((item) => item.section === section)
          const groups = [...new Set(items.map((item) => item.group))]
          // oxlint-disable-next-line typescript/explicit-function-return-type -- Preserve the concrete list-element type for grouped navigation.
          const link = (item: NavigationItem) =>
            html.li.children(
              html.a
                .attr('href', item.slug)
                .attr('aria-current', item.slug === current.slug ? 'page' : undefined)
                .class('block rounded-md px-2 py-1.5 text-sm hover:bg-sidebar-accent aria-current:bg-sidebar-accent')
                .children(item.title),
            )
          return html.section.class('mb-4').children(
            html.p.class('px-2 py-1 text-xs font-semibold text-muted-foreground').children(section),
            html.ul.attr('aria-label', section).children(
              groups.flatMap((group) => {
                const members = items.filter((item) => item.group === group)
                if (Predicate.isNullish(group) || String.isEmpty(group)) {
                  return members.map((item) => link(item))
                }
                return [
                  html.li.children(
                    html.span.class('block px-2 py-1 text-xs text-muted-foreground').children(group),
                    html.ul
                      .attr('aria-label', group)
                      .class('ml-2 border-l border-sidebar-border pl-2')
                      .children(members.map((item) => link(item))),
                  ),
                ]
              }),
            ),
          )
        }),
        Array.isArrayEmpty(filtered) &&
          html.p
            .class('p-3 text-sm text-muted-foreground')
            .children(locale === 'en' ? 'No guides match your search.' : '一致するガイドはありません。'),
      ),
    html.a
      .attr('href', 'https://github.com/totto2727-org/oxlint')
      .class('p-4 text-xs text-muted-foreground')
      .children(locale === 'en' ? 'oxlint website' : 'oxlint 公式サイト'),
  )
}

export const docsShell = <Msg>(html: Html.H<Msg>, options: ShellOptions<Msg>): View.Content<Msg> => {
  const { current, headings, locale, navigation: items } = options
  const index = items.findIndex((item) => item.slug === current.slug)
  // oxlint-disable-next-line eslint/no-magic-numbers -- Adjacent indices represent the previous and next pages.
  const previous = items[index - 1]
  // oxlint-disable-next-line eslint/no-magic-numbers -- findIndex returns -1 when the current page is absent.
  const next = index === -1 ? undefined : items[index + 1]
  return html.div.class('min-h-screen bg-background text-foreground md:flex').children(
    html.a
      .attr('href', '#main-content')
      .class('skip-link')
      .children(locale === 'en' ? 'Skip to content' : '本文へ移動'),
    html.aside
      .class('sticky top-0 hidden h-screen w-64 shrink-0 border-r border-sidebar-border bg-sidebar md:block')
      .children(navigation(html, options)),
    html.dialog
      .modal(options.mobileOpen)
      .attr('aria-label', locale === 'en' ? 'Documentation navigation' : 'ドキュメントナビゲーション')
      .class('m-0 h-full max-h-none w-72 max-w-[85vw] bg-sidebar p-0 text-sidebar-foreground backdrop:bg-black/50')
      .on('cancel', options.onClose)
      .children(
        Button(html, { onPress: options.onClose })
          .attr('aria-label', locale === 'en' ? 'Close navigation' : 'ナビゲーションを閉じる')
          .class('m-3 rounded p-2')
          .children('×'),
        navigation(html, options),
      ),
    html.div.class('min-w-0 flex-1').children(
      html.header
        .class(
          'sticky top-0 z-20 flex min-h-15 items-center gap-3 border-b border-border/80 bg-background/90 px-4 py-2 backdrop-blur md:px-8',
        )
        .children(
          Button(html, { onPress: options.onOpen })
            .attr('aria-label', 'Toggle Sidebar')
            .class('rounded p-2 md:hidden')
            .children('☰'),
          html.nav
            .attr('aria-label', locale === 'en' ? 'Breadcrumbs' : 'パンくずリスト')
            .class('min-w-0 text-sm')
            .children(
              html.a
                .attr('href', localizedPath('/', locale))
                .children(locale === 'en' ? 'Documentation' : 'ドキュメント'),
              ' / ',
              html.span.attr('aria-current', 'page').children(current.title),
            ),
          html.nav
            .attr('aria-label', locale === 'en' ? 'Language' : '言語')
            .class('ml-auto flex gap-2 text-xs')
            .children(
              html.a
                .attr('href', localizedPath(current.slug, 'en'))
                .attr('lang', 'en')
                .attr('hreflang', 'en')
                .attr('aria-current', locale === 'en' ? 'true' : undefined)
                .children('English'),
              html.a
                .attr('href', localizedPath(current.slug, 'ja'))
                .attr('lang', 'ja')
                .attr('hreflang', 'ja')
                .attr('aria-current', locale === 'ja' ? 'true' : undefined)
                .children('日本語'),
            ),
        ),
      html.div.class('mx-auto grid w-full max-w-[90rem] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_11rem]').children(
        html.main
          .attr('id', 'main-content')
          .class('min-w-0 px-5 py-10 sm:px-8 sm:py-14 lg:px-14')
          .children(
            html.el('noscript').children(
              html.nav
                .attr('aria-label', locale === 'en' ? 'Documentation navigation' : 'ドキュメントナビゲーション')
                .class('docs-noscript-nav')
                .children(
                  html.ul.children(
                    items.map((item) =>
                      html.li.children(html.a.attr('href', item.slug).children(`${item.section}: ${item.title}`)),
                    ),
                  ),
                ),
            ),
            html.div.class('max-w-3xl').children(options.content),
            html.nav
              .attr('aria-label', locale === 'en' ? 'Previous and next pages' : '前後のページ')
              .class('mt-16 grid gap-3 border-t border-border pt-7 sm:grid-cols-2')
              .children(
                previous && html.a.attr('href', previous.slug).children(previous.title),
                next && html.a.attr('href', next.slug).children(next.title),
              ),
          ),
        html.aside
          .attr('aria-label', locale === 'en' ? 'On this page' : 'このページ内')
          .class('hidden border-l border-border/70 px-6 py-14 lg:block')
          .children(
            html.nav
              .class('sticky top-23')
              .children(
                html.ol.children(
                  headings.map((heading) =>
                    html.li.children(html.a.attr('href', `#${heading.id}`).children(heading.title)),
                  ),
                ),
              ),
          ),
      ),
    ),
  )
}
