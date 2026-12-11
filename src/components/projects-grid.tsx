import Link from 'next/link'
import { useTranslations } from 'next-intl'
import type { ProjectEntry } from '@/lib/projects/load'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// Grid of project cards, one per published project. Each card links to /{locale}/projects/{slug}/.
export function ProjectsGrid({ projects, locale }: { projects: ProjectEntry[]; locale: 'en' | 'pt' }) {
  const t = useTranslations('projects')
  return (
    <main className="mx-auto flex max-w-5xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">{t('title')}</h1>
      <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((project) => (
          <li key={project.slug}>
            <Card className="flex h-full flex-col">
              <CardHeader>
                <CardTitle>{project.name}</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col gap-3">
                <p className="text-muted-foreground">{project.summary[locale]}</p>
                {project.stack.length > 0 ? (
                  <div className="flex flex-wrap gap-1">
                    {project.stack.map((item) => (
                      <Badge key={item} variant="secondary">
                        {item}
                      </Badge>
                    ))}
                  </div>
                ) : null}
                {project.repo ? (
                  <p className="text-sm text-muted-foreground">
                    {t('stars')}: {project.repo.stars}
                    {project.repo.language ? ` · ${project.repo.language}` : null}
                  </p>
                ) : null}
                <div className="mt-auto">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/${locale}/projects/${project.slug}/`}>{t('viewProject')}</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </li>
        ))}
      </ul>
    </main>
  )
}
