"use client";

import { SearchInput } from "./SearchInput";
import Link from "next/link";
import { motion } from "framer-motion";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations } from "next-intl";
import { UploadModal } from "./UploadModal";
import { ManualModal } from "./ManualModal";
import { Upload, Bell, HelpCircle } from "lucide-react";

export function Navbar() {
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
    const [isManualModalOpen, setIsManualModalOpen] = useState(false);
    const { user, isLoggedIn, logout } = useAuth();
    const { locale, setLocale } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const t = useTranslations();

    return (
        <>
            <nav className="h-16 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between px-6 bg-white/50 dark:bg-space-blue/50 backdrop-blur-md sticky top-0 z-40">
                <div className="flex items-center gap-8 flex-1">
                    <Link href="/" className="text-xl font-bold tracking-tighter text-space-blue dark:text-off-white shrink-0">
                        {t("common.appName")}
                    </Link>

                    {/* Navbar 내 상시 검색창 (홈 페이지 제외) */}
                    <div className="hidden sm:block flex-1 max-w-md">
                        <SearchInput
                            onSearch={(query) => window.location.href = `/search?q=${encodeURIComponent(query)}`}
                            className="h-10 text-sm"
                        />
                    </div>

                    <div className="hidden lg:flex items-center gap-6 text-sm font-medium text-slate-500">
                        <Link href="/" className="hover:text-space-blue transition-colors font-medium">
                            {t("nav.search")}
                        </Link>

                        {isLoggedIn && (
                            <Link href="/documents" className="hover:text-space-blue transition-colors font-medium text-nowrap">
                                {t("nav.documents")}
                            </Link>
                        )}

                        {user?.role === "ADMIN" && (
                            <Link href="/admin/types" className="hover:text-space-blue transition-colors font-medium text-nowrap">
                                {t("nav.documentTypes")}
                            </Link>
                        )}

                        <div className="flex items-center gap-2 ml-2">
                            {/* 매뉴얼 버튼 */}
                            <button
                                onClick={() => setIsManualModalOpen(true)}
                                className="p-1.5 text-slate-gray hover:text-space-blue transition-colors border border-slate-200 dark:border-slate-700 rounded flex items-center gap-1.5"
                                title="사용자 매뉴얼"
                            >
                                <HelpCircle size={16} />
                                <span className="text-[11px] font-bold">HELP</span>
                            </button>

                            {/* 언어 전환 버튼 */}
                            <button
                                onClick={() => setLocale(locale === "ko" ? "en" : "ko")}
                                className="px-2 py-1 text-xs font-medium text-slate-gray dark:text-slate-400 hover:text-space-blue transition-colors border border-slate-200 dark:border-slate-700 rounded"
                            >
                                🌐 {locale === "ko" ? "EN" : "KO"}
                            </button>

                            {/* 테마 전환 버튼 */}
                            <button
                                onClick={toggleTheme}
                                className="p-1.5 text-slate-gray hover:text-space-blue transition-colors border border-slate-200 dark:border-slate-700 rounded"
                            >
                                {theme === "dark" ? "☀️" : "🌙"}
                            </button>
                        </div>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    {isLoggedIn ? (
                        <>
                            <div className="flex items-center gap-3 mr-2">
                                <div className="text-right hidden sm:block">
                                    <p className="text-sm font-bold text-slate-700 dark:text-slate-200">{user?.name}</p>
                                    <p className="text-xs text-slate-500 dark:text-slate-400">{user?.role}</p>
                                </div>
                                <button
                                    onClick={logout}
                                    className="text-sm text-slate-500 hover:text-red-500 transition-colors"
                                >
                                    {t("nav.logout")}
                                </button>
                            </div>
                            <button
                                onClick={() => setIsUploadModalOpen(true)}
                                className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-off-white bg-cyan-mist/80 hover:bg-cyan-mist rounded-lg transition-colors"
                            >
                                <Upload size={16} />
                                {t("documents.newDocument")}
                            </button>
                            <button className="p-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                                <Bell size={20} />
                            </button>
                            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-cyan-mist to-space-blue" />
                        </>
                    ) : (
                        <Link
                            href="/login"
                            className="px-4 py-2 text-sm font-bold text-white bg-space-blue hover:bg-space-blue/90 rounded-lg transition-all"
                        >
                            {t("nav.login")}
                        </Link>
                    )}
                </div>
            </nav>

            <UploadModal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} />
            <ManualModal isOpen={isManualModalOpen} onClose={() => setIsManualModalOpen(false)} />
        </>
    );
}
