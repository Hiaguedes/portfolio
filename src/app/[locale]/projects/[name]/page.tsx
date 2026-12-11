import { hasLocale, NextIntlClientProvider } from 'next-intl'
import { setRequestLocale } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { routing } from '@/i18n/routing'
import { createSanityFetcher } from '@/content/client'
import { getProjects } from '@/content/fetchers'
import { createGithubClient } from '@/lib/github/repo'
import { loadProjectEntries } from '@/lib/projects/load'
import { ProjectDetail } from '@/components/project-detail'
import en from '../../../../../messages/en.json'
import pt from '../../../../../messages/pt.json'

const messagesByLocale = { en, pt }

// One static page per published project and locale (TD-01). The slug is the `name` segment.
export async function generateStaticParams() {
  const projects = await getProjects(createSanityFetcher())
  return routing.locales.flatMap((locale) =>
    projects.map((project) => ({ locale, name: project.slug })),
  )
}

// /{locale}/projects/{name}: project data from Sanity + GitHub, social preview resolved (TD-06).
export default async function ProjectPage({
  params,
}: {
  params: Promise<{ locale: string; name: string }>
}) {
  const { locale, name } = await params
  if (!hasLocale(routing.locales, locale)) notFound()
  setRequestLocale(locale)

  const projects = await loadProjectEntries(createSanityFetcher(), createGithubClient())
  const project = projects.find((entry) => entry.slug === name)
  if (!project) notFound()

  return (
    <NextIntlClientProvider locale={locale} messages={messagesByLocale[locale]}>
      <ProjectDetail project={project} locale={locale} />
    </NextIntlClientProvider>
  )
}
