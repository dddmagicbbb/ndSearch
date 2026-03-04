import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "ANTIGRVITY | AI 기반 사내 데이터 통합 검색",
  description: "PLM, PMS, ERP 및 파일 서버 통합 검색 시스템",
};

import { Providers } from "@/components/providers/Providers";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" suppressHydrationWarning>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@100;300;400;500;700;900&display=swap"
        />
      </head>
      <body className="antialiased font-sans">
        <Providers>
          {children}
        </Providers>
      </body>
    </html>
  );
}
