"use client";

import { AuthProvider } from "@/context/AuthContext";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { NextIntlClientProvider } from "next-intl";
import { useEffect, useState } from "react";

export function Providers({ children }: { children: React.ReactNode }) {
    const [messages, setMessages] = useState({});
    const [locale, setLocale] = useState("ko");

    useEffect(() => {
        // 클라이언트에서 쿠키에서 locale 읽기
        const cookieLocale =
            document.cookie
                .split("; ")
                .find((row) => row.startsWith("NEXT_LOCALE="))
                ?.split("=")[1] || "ko";

        setLocale(cookieLocale);

        // 동적으로 메시지 로드 (경로를 더 명확하게)
        import(`../../../messages/${cookieLocale}.json`)
            .then((mod) => setMessages(mod.default))
            .catch((err) => console.error("Failed to load messages:", err));
    }, []);

    // 메시지가 로드되기 전에는 아무것도 렌더링하지 않거나 로딩 인디케이터 표시
    if (Object.keys(messages).length === 0) {
        return null; // 또는 로딩 스피너
    }

    return (
        <NextIntlClientProvider locale={locale} messages={messages}>
            <ThemeProvider>
                <LanguageProvider>
                    <AuthProvider>{children}</AuthProvider>
                </LanguageProvider>
            </ThemeProvider>
        </NextIntlClientProvider>
    );
}
