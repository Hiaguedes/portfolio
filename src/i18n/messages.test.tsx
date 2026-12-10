import { render, screen } from '@testing-library/react'
import { NextIntlClientProvider, useTranslations } from 'next-intl'
import { describe, expect, it } from 'vitest'
import en from '../../messages/en.json'
import pt from '../../messages/pt.json'

// Same keys the placeholder locale page uses (src/app/[locale]/page.tsx).
// The async server page itself is covered by the static build (SI-3 AC); this checks
// that each locale's message file resolves to the right text in the UI.
function HomeHeading() {
  const t = useTranslations('home')
  return (
    <>
      <h1>{t('title')}</h1>
      <p>{t('welcome')}</p>
    </>
  )
}

function renderIn(locale: 'en' | 'pt', messages: Record<string, unknown>) {
  return render(
    <NextIntlClientProvider locale={locale} messages={messages}>
      <HomeHeading />
    </NextIntlClientProvider>,
  )
}

describe('messages per locale', () => {
  it('renders English text for the en locale', () => {
    renderIn('en', en)
    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeTruthy()
    expect(screen.getByText('Welcome')).toBeTruthy()
  })

  it('renders Portuguese text for the pt locale', () => {
    renderIn('pt', pt)
    expect(screen.getByRole('heading', { name: 'Portfólio' })).toBeTruthy()
    expect(screen.getByText('Bem-vindo')).toBeTruthy()
  })

  it('keeps en and pt message keys in parity', () => {
    const keys = (obj: Record<string, unknown>, prefix = ''): string[] =>
      Object.entries(obj).flatMap(([k, v]) =>
        v && typeof v === 'object'
          ? keys(v as Record<string, unknown>, `${prefix}${k}.`)
          : [`${prefix}${k}`],
      )
    expect(keys(pt).sort()).toEqual(keys(en).sort())
  })
})
