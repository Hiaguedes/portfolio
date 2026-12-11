import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { createSanityFetcher } from '@/content/client'
import { getWhoami } from '@/content/fetchers'
import { WhoamiView } from '@/components/whoami-view'
import en from '../../../../messages/en.json'
import pt from '../../../../messages/pt.json'

const messagesByLocale = { en, pt }

// /{locale}/whoami: content read from Sanity at build time (TD-03). A malformed document fails the build.
export default async function WhoamiPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const whoami = await getWhoami(createSanityFetcher())

  return (
    <NextIntlClientProvider locale={locale} messages={messagesByLocale[locale]}>
      <WhoamiView whoami={whoami} locale={locale} />
    </NextIntlClientProvider>
  )
}
