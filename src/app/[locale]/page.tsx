import { useTranslations } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'

// SI-3 placeholder: proves the locale route renders translated UI text.
// The real /home route is built in SI-12.
export default async function LocaleHome({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  setRequestLocale(locale)
  return <Heading />
}

function Heading() {
  const t = useTranslations('home')
  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold">{t('title')}</h1>
      <p>{t('welcome')}</p>
    </main>
  )
}
