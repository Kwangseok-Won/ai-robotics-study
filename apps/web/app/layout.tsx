import type { Metadata } from "next"
import localFont from "next/font/local"

import "@workspace/ui/globals.css"
import "@workspace/display/study.css"
import { StyledJsxRegistry } from "@/components/styled-jsx-registry"
import { ThemeProvider } from "@/components/theme-provider"
import { displayInlineScript } from "@workspace/display"
import { cn } from "@workspace/ui/lib/utils"

// Geist comes from the `geist` package, so builds need no access to Google Fonts
// (Codex Cloud's proxy blocks fonts.googleapis.com).
const geist = localFont({
  src: "../node_modules/geist/dist/fonts/geist-sans/Geist-Variable.woff2",
  variable: "--font-sans",
})

const fontMono = localFont({
  src: "../node_modules/geist/dist/fonts/geist-mono/GeistMono-Variable.woff2",
  variable: "--font-mono",
})

export const metadata: Metadata = {
  title: {
    default: "AI 로보틱스 학습 노트",
    template: "%s | AI 로보틱스 학습 노트",
  },
  description: "Modern Robotics와 Dive into Deep Learning을 따라가는 학습 노트",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="ko"
      suppressHydrationWarning
      className={cn(
        "antialiased",
        fontMono.variable,
        "font-sans",
        geist.variable
      )}
    >
      <head>
        {/* Applies the stored brightness before the first paint. */}
        <script dangerouslySetInnerHTML={{ __html: displayInlineScript() }} />
      </head>
      <body>
        <StyledJsxRegistry>
          <ThemeProvider>{children}</ThemeProvider>
        </StyledJsxRegistry>
      </body>
    </html>
  )
}
