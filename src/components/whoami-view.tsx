import { useTranslations } from 'next-intl'
import type { Whoami } from '@/content/schema'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

// /whoami body: intro, timeline, resume download and contact links (no contact form in v1, TD-09).
export function WhoamiView({ whoami, locale }: { whoami: Whoami; locale: 'en' | 'pt' }) {
  const t = useTranslations('whoami')
  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-6 p-8">
      <h1 className="text-2xl font-semibold">{t('title')}</h1>
      <p className="text-muted-foreground">{whoami.intro[locale]}</p>

      <Card>
        <CardHeader>
          <CardTitle>{t('timeline')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ol className="flex flex-col gap-4">
            {whoami.timeline.map((item) => (
              <li key={item.period} className="border-l-2 border-border pl-4">
                <span className="text-sm text-muted-foreground">{item.period}</span>{' '}
                <strong>{item.title[locale]}</strong>
                {item.body ? <p className="text-muted-foreground">{item.body[locale]}</p> : null}
              </li>
            ))}
          </ol>
        </CardContent>
      </Card>

      {whoami.resumeUrl ? (
        <div>
          <Button asChild>
            <a href={whoami.resumeUrl} download>
              {t('resume')}
            </a>
          </Button>
        </div>
      ) : null}

      <Card>
        <CardHeader>
          <CardTitle>{t('contact')}</CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-2">
            {whoami.contactLinks.map((link) => (
              <li key={link.url}>
                <Button asChild variant="outline" size="sm">
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </main>
  )
}
