import { defineRouting } from 'next-intl/routing'

// TD-04: English + Portuguese, locale prefix always present.
// Static export has no middleware, so the prefix is mandatory (next-intl docs).
export const routing = defineRouting({
  locales: ['en', 'pt'],
  defaultLocale: 'en',
  localePrefix: 'always',
})

export type Locale = (typeof routing.locales)[number]
