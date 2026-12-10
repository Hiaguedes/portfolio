'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { routing } from '@/i18n/routing'

// TD-04: static export has no server redirect, so `/` redirects on the client to a
// locale route, picking the first browser language we support (default: en).
export default function RootRedirect() {
  const router = useRouter()

  useEffect(() => {
    const supported = routing.locales as readonly string[]
    const match = navigator.languages
      .map((lang) => lang.split('-')[0])
      .find((lang) => supported.includes(lang))
    router.replace(`/${match ?? routing.defaultLocale}/`)
  }, [router])

  return null
}
