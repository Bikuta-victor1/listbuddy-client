/**
 * layout.tsx (App Router root)
 * ─────────────────────────────────────────────────────────────────────────────
 * PURPOSE:
 *  - Provides HTML <head>/<body> structure
 *  - Exposes PWA manifest + theme color
 *  - Wraps every page in a consistent layout (fonts, spacing)
 */
export const metadata = {
  title: 'ListBuddy',
  description: 'Offline-friendly tasks',
  // These two properties let Next inject <link rel="manifest"> and theme color
  manifest: '/manifest.json',
  themeColor: '#000000',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      {/* Keep global styles simple for now; tailwind etc. can be added later */}
      <body style={{ fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, sans-serif' }}>
        {children}
      </body>
    </html>
  );
}
