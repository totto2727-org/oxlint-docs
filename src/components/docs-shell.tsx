'use client'

import * as React from 'react'
import { Array, String } from 'effect'
import { localizedPath } from '#src/content/locale.ts'
import type { DocLocale } from '#src/content/locale.ts'
import { ArrowLeftIcon, ArrowRightIcon, ExternalLinkIcon, SearchIcon } from 'lucide-react'
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
} from './ui/sidebar.tsx'

type NavigationItem = Readonly<{ slug: string; title: string; section: string; group?: string }>
type Heading = Readonly<{ id: string; title: string }>

export type DocsShellProps = Readonly<{
  locale?: DocLocale
  current: NavigationItem
  navigation: Readonly<NavigationItem[]>
  headings: Readonly<Heading[]>
  children: React.ReactNode
}>

const DocsNavigationItem = ({
  item,
  active,
  onSelect,
}: Readonly<{ item: NavigationItem; active: boolean; onSelect: () => void }>): React.JSX.Element => (
  <SidebarMenuItem>
    <SidebarMenuButton asChild isActive={active}>
      <a href={item.slug} aria-current={active ? 'page' : undefined} onClick={onSelect}>
        {item.title}
      </a>
    </SidebarMenuButton>
  </SidebarMenuItem>
)

const DocsBrandLink = ({ locale }: Readonly<{ locale: DocLocale }>): React.JSX.Element => (
  <a
    href={localizedPath('/', locale)}
    className='rounded-md px-2 py-1 outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring'
  >
    <span className='block font-mono text-sm font-semibold tracking-tight'>@totto2727/oxlint</span>
    <span className='block pt-0.5 text-xs text-sidebar-foreground/60'>TypeScript and Effect lint rules.</span>
  </a>
)

const DocsSearchField = ({
  locale,
  query,
  onQueryChange,
}: Readonly<{
  locale: DocLocale
  query: string
  onQueryChange: (event: React.ChangeEvent<HTMLInputElement>) => void
}>): React.JSX.Element => (
  <label className='relative block px-1'>
    <span className='sr-only'>{locale === 'en' ? 'Filter guides' : 'ガイドを絞り込む'}</span>
    <SearchIcon
      aria-hidden='true'
      className='pointer-events-none absolute top-2.5 left-3 size-3.5 text-muted-foreground'
    />
    <SidebarInput
      value={query}
      onChange={onQueryChange}
      placeholder={locale === 'en' ? 'Search guides' : 'ガイドを検索'}
      className='pl-7'
    />
  </label>
)

const DocsNavigationHeader = ({
  locale,
  query,
  onQueryChange,
}: Readonly<{
  locale: DocLocale
  query: string
  onQueryChange: (event: React.ChangeEvent<HTMLInputElement>) => void
}>): React.JSX.Element => (
  <SidebarHeader>
    <DocsBrandLink locale={locale} />
    <DocsSearchField locale={locale} query={query} onQueryChange={onQueryChange} />
  </SidebarHeader>
)

const DocsNavigationGroup = ({
  group,
  items,
  currentSlug,
  onSelect,
}: Readonly<{
  group: string
  items: Readonly<NavigationItem[]>
  currentSlug: string
  onSelect: () => void
}>): React.JSX.Element => (
  <SidebarMenuItem>
    <span className='block px-2 py-1.5 text-xs font-medium text-sidebar-foreground/75'>{group}</span>
    <SidebarMenu aria-label={group} className='ml-2 border-l border-sidebar-border pl-2'>
      {items
        .filter((candidate) => candidate.group === group)
        .map((candidate) => (
          <DocsNavigationItem
            key={candidate.slug}
            item={candidate}
            active={candidate.slug === currentSlug}
            onSelect={onSelect}
          />
        ))}
    </SidebarMenu>
  </SidebarMenuItem>
)

const DocsNavigationSection = ({
  section,
  items,
  currentSlug,
  onSelect,
}: Readonly<{
  section: string
  items: Readonly<NavigationItem[]>
  currentSlug: string
  onSelect: () => void
}>): React.JSX.Element => (
  <SidebarGroup>
    <SidebarGroupLabel>{section}</SidebarGroupLabel>
    <SidebarMenu aria-label={section}>
      {items.map((item, index) => {
        if (String.isEmpty(item.group ?? '')) {
          return (
            <DocsNavigationItem key={item.slug} item={item} active={item.slug === currentSlug} onSelect={onSelect} />
          )
        }
        if (items.findIndex((candidate) => candidate.group === item.group) !== index) {
          // oxlint-disable-next-line unicorn/no-null -- React omits duplicate navigation group fragments.
          return null
        }
        const groupName = item.group ?? ''
        return (
          <DocsNavigationGroup
            key={`group:${groupName}`}
            group={groupName}
            items={items}
            currentSlug={currentSlug}
            onSelect={onSelect}
          />
        )
      })}
    </SidebarMenu>
  </SidebarGroup>
)

const DocsExternalSiteLink = ({ locale }: Readonly<{ locale: DocLocale }>): React.JSX.Element => (
  <a
    className='flex items-center gap-2 rounded-md px-2 py-2 text-xs text-sidebar-foreground/65 outline-none hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:ring-2 focus-visible:ring-sidebar-ring'
    href='https://github.com/totto2727-org/oxlint'
    target='_blank'
    rel='noreferrer'
  >
    {locale === 'en' ? 'oxlint website' : 'oxlint 公式サイト'}{' '}
    <ExternalLinkIcon aria-hidden='true' className='size-3' />
  </a>
)

const DocsNavigationFooter = ({ locale }: Readonly<{ locale: DocLocale }>): React.JSX.Element => (
  <SidebarFooter>
    <DocsExternalSiteLink locale={locale} />
  </SidebarFooter>
)

const DocsNavigation = ({
  current,
  navigation,
  locale = 'ja',
}: Pick<DocsShellProps, 'current' | 'navigation' | 'locale'>): React.JSX.Element => {
  const [query, setQuery] = React.useState('')
  const { setOpenMobile } = useSidebar()
  const closeMobile = React.useCallback(() => {
    setOpenMobile(false)
  }, [setOpenMobile])
  const updateQuery = React.useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    setQuery(event.target.value)
  }, [])
  const filtered = navigation.filter((item) =>
    [item.section, item.group, item.title]
      .filter(Boolean)
      .join(' ')
      .toLocaleLowerCase()
      .includes(query.toLocaleLowerCase()),
  )
  const sections = [...new Set(filtered.map((item) => item.section))].map((section) => ({
    items: filtered.filter((item) => item.section === section),
    section,
  }))

  return (
    <>
      <DocsNavigationHeader locale={locale} query={query} onQueryChange={updateQuery} />
      <SidebarSeparator />
      <SidebarContent>
        {sections.map(({ section, items: sectionItems }) => (
          <DocsNavigationSection
            key={section}
            section={section}
            items={sectionItems}
            currentSlug={current.slug}
            onSelect={closeMobile}
          />
        ))}
        {Array.isReadonlyArrayEmpty(filtered) && (
          <p className='px-5 py-4 text-sm text-sidebar-foreground/60'>
            {locale === 'en' ? 'No guides match your search.' : '一致するガイドはありません。'}
          </p>
        )}
      </SidebarContent>
      <DocsNavigationFooter locale={locale} />
    </>
  )
}

const PreviousPageLink = ({
  item,
  locale,
}: Readonly<{ item: NavigationItem; locale: DocLocale }>): React.JSX.Element => (
  <a
    href={item.slug}
    className='group rounded-lg border border-border p-4 outline-none hover:border-foreground/25 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring'
  >
    <span className='flex items-center gap-1 text-xs text-muted-foreground'>
      <ArrowLeftIcon className='size-3' /> {locale === 'en' ? 'Previous page' : '前のページ'}
    </span>
    <span className='mt-1 block font-medium group-hover:text-emerald-700'>{item.title}</span>
  </a>
)

const NextPageLink = ({ item, locale }: Readonly<{ item: NavigationItem; locale: DocLocale }>): React.JSX.Element => (
  <a
    href={item.slug}
    className='group rounded-lg border border-border p-4 text-right outline-none hover:border-foreground/25 hover:bg-muted/40 focus-visible:ring-2 focus-visible:ring-ring'
  >
    <span className='flex items-center justify-end gap-1 text-xs text-muted-foreground'>
      {locale === 'en' ? 'Next page' : '次のページ'} <ArrowRightIcon className='size-3' />
    </span>
    <span className='mt-1 block font-medium group-hover:text-emerald-700'>{item.title}</span>
  </a>
)

const PreviousNext = ({
  current,
  navigation,
  locale = 'ja',
}: Pick<DocsShellProps, 'current' | 'navigation' | 'locale'>): React.JSX.Element | null => {
  const index = navigation.findIndex((item) => item.slug === current.slug)
  // oxlint-disable-next-line eslint/no-magic-numbers -- One position before the current item is its previous neighbor.
  const previous = navigation[index - 1]
  // oxlint-disable-next-line eslint/no-magic-numbers -- findIndex returns -1 for a missing item; otherwise use the next position.
  const next = index === -1 ? undefined : navigation[index + 1]
  if (!previous && !next) {
    // oxlint-disable-next-line unicorn/no-null -- React renders no previous/next region when both are absent.
    return null
  }
  return (
    <nav
      aria-label={locale === 'en' ? 'Previous and next pages' : '前後のページ'}
      className='mt-16 grid gap-3 border-t border-border pt-7 sm:grid-cols-2'
    >
      {previous ? <PreviousPageLink item={previous} locale={locale} /> : <span />}
      {next && <NextPageLink item={next} locale={locale} />}
    </nav>
  )
}

const DocsBreadcrumbItem = ({
  label,
  isCurrent,
}: Readonly<{ label: string; isCurrent: boolean }>): React.JSX.Element => (
  <li className='flex min-w-0 items-baseline gap-1.5'>
    <span aria-hidden='true'>/</span>
    <span
      aria-current={isCurrent ? 'page' : undefined}
      className={isCurrent ? 'min-w-0 text-sm font-medium wrap-break-word text-foreground' : 'min-w-0 wrap-break-word'}
    >
      {label}
    </span>
  </li>
)

const DocsBreadcrumbHome = ({ locale }: Readonly<{ locale: DocLocale }>): React.JSX.Element => (
  <li>
    <a
      href={localizedPath('/', locale)}
      className='rounded-sm outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring'
    >
      {locale === 'en' ? 'Documentation' : 'ドキュメント'}
    </a>
  </li>
)

const DocsBreadcrumbs = ({
  current,
  locale,
}: Readonly<{ current: NavigationItem; locale: DocLocale }>): React.JSX.Element => {
  const labels = [current.section, ...(String.isEmpty(current.group ?? '') ? [] : [current.group ?? '']), current.title]
  return (
    <nav aria-label={locale === 'en' ? 'Breadcrumbs' : 'パンくずリスト'} className='min-w-0'>
      <ol className='flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground'>
        <DocsBreadcrumbHome locale={locale} />
        {labels.map((label, index) => (
          // oxlint-disable-next-line react/no-array-index-key -- Breadcrumb positions are stable and labels may repeat.
          <DocsBreadcrumbItem key={index} label={label} isCurrent={index === labels.lastIndexOf(current.title)} />
        ))}
      </ol>
    </nav>
  )
}

const DocsLanguageSwitch = ({ slug, locale }: Readonly<{ slug: string; locale: DocLocale }>): React.JSX.Element => (
  <nav aria-label={locale === 'en' ? 'Language' : '言語'} className='ml-auto flex shrink-0 gap-2 text-xs'>
    <a
      href={localizedPath(slug, 'en')}
      hrefLang='en'
      lang='en'
      aria-current={locale === 'en' ? 'true' : undefined}
      className='rounded px-1 py-2 underline-offset-4 hover:underline aria-current:font-semibold'
    >
      English
    </a>
    <a
      href={localizedPath(slug, 'ja')}
      hrefLang='ja'
      lang='ja'
      aria-current={locale === 'ja' ? 'true' : undefined}
      className='rounded px-1 py-2 underline-offset-4 hover:underline aria-current:font-semibold'
    >
      日本語
    </a>
  </nav>
)

const DocsHeader = ({
  current,
  locale,
}: Readonly<{ current: NavigationItem; locale: DocLocale }>): React.JSX.Element => (
  <header className='sticky top-0 z-20 flex min-h-15 items-center gap-3 border-b border-border/80 bg-background/90 px-4 py-2 backdrop-blur md:px-8'>
    <SidebarTrigger aria-label='Toggle Sidebar' className='md:hidden' />
    <DocsBreadcrumbs current={current} locale={locale} />
    <DocsLanguageSwitch slug={current.slug} locale={locale} />
  </header>
)

const DocsNoscriptNavItem = ({
  item,
  currentSlug,
}: Readonly<{ item: NavigationItem; currentSlug: string }>): React.JSX.Element => (
  <li>
    <a href={item.slug} aria-current={item.slug === currentSlug ? 'page' : undefined}>
      {item.section}: {String.isEmpty(item.group ?? '') ? '' : `${item.group}: `}
      {item.title}
    </a>
  </li>
)

const DocsNoscriptNavList = ({
  current,
  navigation,
  locale,
}: Readonly<{
  current: NavigationItem
  navigation: Readonly<NavigationItem[]>
  locale: DocLocale
}>): React.JSX.Element => (
  <nav
    aria-label={locale === 'en' ? 'Documentation navigation' : 'ドキュメントナビゲーション'}
    className='docs-noscript-nav'
  >
    <p>
      <strong>@totto2727/oxlint</strong> TypeScript and Effect lint rules.
    </p>
    <ul>
      {navigation.map((item) => (
        <DocsNoscriptNavItem key={item.slug} item={item} currentSlug={current.slug} />
      ))}
    </ul>
  </nav>
)

const DocsNoscriptNav = ({
  current,
  navigation,
  locale,
}: Readonly<{
  current: NavigationItem
  navigation: Readonly<NavigationItem[]>
  locale: DocLocale
}>): React.JSX.Element => (
  <noscript>
    <DocsNoscriptNavList current={current} navigation={navigation} locale={locale} />
  </noscript>
)

const DocsTocItem = ({ heading }: Readonly<{ heading: Heading }>): React.JSX.Element => (
  <li>
    <a
      className='block -ml-px border-l border-transparent [overflow-wrap:anywhere] py-0.5 pl-3 text-muted-foreground outline-none hover:border-emerald-600 hover:text-foreground focus-visible:border-emerald-600 focus-visible:text-foreground'
      href={`#${heading.id}`}
    >
      {heading.title}
    </a>
  </li>
)

const DocsTocNav = ({
  headings,
  locale,
}: Readonly<{ headings: Readonly<Heading[]>; locale: DocLocale }>): React.JSX.Element => (
  <nav className='sticky top-23'>
    <p className='mb-3 text-xs font-semibold tracking-[0.12em] text-muted-foreground uppercase'>
      {locale === 'en' ? 'On this page' : 'このページ内'}
    </p>
    <ol className='space-y-2 border-l border-border text-sm'>
      {headings.map((heading) => (
        <DocsTocItem key={heading.id} heading={heading} />
      ))}
    </ol>
  </nav>
)

const DocsToc = ({
  headings,
  locale,
}: Readonly<{ headings: Readonly<Heading[]>; locale: DocLocale }>): React.JSX.Element => (
  <aside
    aria-label={locale === 'en' ? 'On this page' : 'このページ内'}
    className='hidden border-l border-border/70 px-6 py-14 lg:block'
  >
    {Array.isReadonlyArrayNonEmpty(headings) && <DocsTocNav headings={headings} locale={locale} />}
  </aside>
)

const DocsBody = ({
  current,
  navigation,
  headings,
  children,
  locale,
}: Readonly<{
  current: NavigationItem
  navigation: Readonly<NavigationItem[]>
  headings: Readonly<Heading[]>
  children: React.ReactNode
  locale: DocLocale
}>): React.JSX.Element => (
  <div className='mx-auto grid w-full max-w-[90rem] grid-cols-1 lg:grid-cols-[minmax(0,1fr)_11rem]'>
    <main id='main-content' className='min-w-0 px-5 py-10 sm:px-8 sm:py-14 lg:px-14'>
      <DocsNoscriptNav current={current} navigation={navigation} locale={locale} />
      <div className='max-w-3xl'>{children}</div>
      <PreviousNext current={current} navigation={navigation} locale={locale} />
    </main>
    <DocsToc headings={headings} locale={locale} />
  </div>
)

export const DocsShell = ({
  current,
  navigation,
  headings,
  children,
  locale = 'ja',
}: DocsShellProps): React.JSX.Element => (
  <SidebarProvider defaultOpen>
    <a href='#main-content' className='skip-link'>
      {locale === 'en' ? 'Skip to content' : '本文へ移動'}
    </a>
    <Sidebar>
      <DocsNavigation current={current} navigation={navigation} locale={locale} />
    </Sidebar>
    <SidebarInset>
      <DocsHeader current={current} locale={locale} />
      <DocsBody current={current} navigation={navigation} headings={headings} locale={locale}>
        {children}
      </DocsBody>
    </SidebarInset>
  </SidebarProvider>
)
