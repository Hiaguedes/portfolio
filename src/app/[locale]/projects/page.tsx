import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { createSanityFetcher } from '@/content/client'
import { createGithubClient } from '@/lib/github/repo'
import { loadProjectEntries } from '@/lib/projects/load'
import { ProjectsGrid } from '@/components/projects-grid'
import en from '../../../../messages/en.json'
import pt from '../../../../messages/pt.json'

const messagesByLocale = { en, pt }

// /{locale}/projects: one card per published project, content + GitHub data read at build (TD-03, TD-06).
export default async function ProjectsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const projects = await loadProjectEntries(createSanityFetcher(), createGithubClient())

  return (
    <NextIntlClientProvider locale={locale} messages={messagesByLocale[locale]}>
      <ProjectsGrid projects={projects} locale={locale} />
    </NextIntlClientProvider>
  )
}
