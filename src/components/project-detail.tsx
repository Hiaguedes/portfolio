import { useTranslations } from 'next-intl'
import type { ProjectEntry } from '@/lib/projects/load'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// Project page body. The social preview is the curated image when set; otherwise a placeholder
// marks the generated card (the card itself is produced by a later SI).
export function ProjectDetail({ project, locale }: { project: ProjectEntry; locale: 'en' | 'pt' }) {
  const t = useTranslations('projects')
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">{project.name}</h1>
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
        <div className="flex flex-wrap items-center gap-3 text-sm">
          <Button asChild variant="outline" size="sm">
            <a href={project.repo.htmlUrl} target="_blank" rel="noopener noreferrer">
              {t('repository')}
            </a>
          </Button>
          <span className="text-muted-foreground">
            {t('stars')}: {project.repo.stars}
          </span>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{t('socialPreview')}</CardTitle>
        </CardHeader>
        <CardContent>
          {project.social.kind === 'curated' ? (
            // eslint-disable-next-line @next/next/no-img-element -- static export; image comes from the Sanity CDN
            <img src={project.social.url} alt={project.name} className="rounded-md" />
          ) : (
            <div data-social-card={project.social.slug} className="rounded-md border border-dashed border-border p-8 text-center text-muted-foreground">
              {t('generatedCard')}
            </div>
          )}
        </CardContent>
      </Card>
    </main>
  )
}
