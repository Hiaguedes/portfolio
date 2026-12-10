// Root layout is a pass-through: next-intl static export needs one at app/layout.tsx
// when a root page exists. The <html>/<body> live in app/[locale]/layout.tsx.
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children
}
