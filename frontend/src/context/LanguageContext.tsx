"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";

type Locale = "ko" | "en";

interface LanguageContextType {
    locale: Locale;
    setLocale: (locale: Locale) => void;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const pathname = usePathname();
    const [locale, setLocaleState] = useState<Locale>("ko");

    useEffect(() => {
        // 1. 쿠키에서 언어 읽기
        const cookieLocale = document.cookie
            .split("; ")
            .find((row) => row.startsWith("NEXT_LOCALE="))
            ?.split("=")[1] as Locale | undefined;

        if (cookieLocale) {
            setLocaleState(cookieLocale);
        } else {
            // 2. OS 언어 감지
            const browserLang = navigator.language.toLowerCase();
            const detectedLocale = browserLang.startsWith("ko") ? "ko" : "en";
            setLocaleState(detectedLocale);
            // 쿠키에 저장
            document.cookie = `NEXT_LOCALE=${detectedLocale}; path=/; max-age=31536000`;
        }
    }, []);

    const setLocale = (newLocale: Locale) => {
        setLocaleState(newLocale);
        // 쿠키에 저장
        document.cookie = `NEXT_LOCALE=${newLocale}; path=/; max-age=31536000`;
        // 페이지 새로고침하여 서버 컴포넌트에 반영
        router.refresh();
    };

    return (
        <LanguageContext.Provider value={{ locale, setLocale }}>
            {children}
        </LanguageContext.Provider>
    );
}

export function useLanguage() {
    const context = useContext(LanguageContext);
    if (!context) {
        throw new Error("useLanguage must be used within LanguageProvider");
    }
    return context;
}
