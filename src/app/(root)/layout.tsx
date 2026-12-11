// Root layout of the `/` redirect page (its own root, via route group). The locale tree under
// app/[locale] has its own root layout with <html lang={locale}>, so the two never share one.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
