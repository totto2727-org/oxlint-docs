import { Predicate } from 'effect'
import { documentLocale, documentPath, localizedPath } from './content/locale.ts'
import { retiredRuleRedirects } from './content/policies.ts'

export const retiredRuleLocation = (method: string, url: URL): string | undefined => {
  if (method !== 'GET' && method !== 'HEAD') {
    return undefined
  }
  const path = documentPath(url.pathname).replace(/\/+$/u, '')
  const target = retiredRuleRedirects.get(path)
  if (Predicate.isNullish(target)) {
    return undefined
  }
  const destination = new URL(target, url.origin)
  const location = /^\/(?:en|ja)(?:\/|$)/u.test(url.pathname)
    ? localizedPath(destination.pathname, documentLocale(url.pathname))
    : destination.pathname
  return `${location}${url.search}${destination.hash}`
}
