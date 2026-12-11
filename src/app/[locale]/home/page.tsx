import { hasLocale, NextIntlClientProvider, useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { fetchHeroJson } from '@/lib/hero/hero-json'
import { HeroEditor } from '@/components/hero-editor'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import en from '../../../../messages/en.json'
import pt from '../../../../messages/pt.json'

const messagesByLocale = { en, pt }

// /{locale}/home: built once per locale (static export). The hero JSON is fetched at build time (TD-02).
export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const json = await fetchHeroJson()

  return (
    <NextIntlClientProvider locale={locale} messages={messagesByLocale[locale]}>
      <HomeView json={json} />
    </NextIntlClientProvider>
  )
}

function HomeView({ json }: { json: string }) {
  const t = useTranslations('home')
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">{t('title')}</h1>
      <p className="text-muted-foreground">{t('intro')}</p>
      <Card>
        <CardHeader>
          <CardTitle>{t('editorTitle')}</CardTitle>
        </CardHeader>
        <CardContent>
          <HeroEditor json={json} />
        </CardContent>
      </Card>
    </main>
  )
}
