"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTheme } from "@/context/ThemeContext";
import { useTranslations } from "next-intl";
import { motion } from "framer-motion";
import { API_BASE_URL } from "@/lib/api";

export default function LoginPage() {
    const [userId, setUserId] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { login } = useAuth();
    const { locale, setLocale } = useLanguage();
    const { theme, toggleTheme } = useTheme();
    const t = useTranslations();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError("");

        try {
            const response = await fetch(`${API_BASE_URL}/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ user_id: userId, password }),
            });

            if (response.ok) {
                const data = await response.json();
                login(data);
                router.push("/");
            } else {
                const errData = await response.json();
                setError(errData.detail || t("login.invalidCredentials"));
            }
        } catch (err: any) {
            setError(t("login.error"));
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-off-white dark:bg-space-blue">
            {/* Background Orbs */}
            <div className="absolute top-[-10%] left-[-10%] h-[500px] w-[500px] rounded-full bg-cyan-mist/10 blur-[120px]" />
            <div className="absolute bottom-[-10%] right-[-10%] h-[500px] w-[500px] rounded-full bg-space-blue/10 dark:bg-cyan-mist/5 blur-[120px]" />

            {/* Language and Theme Controls - Top Right */}
            <div className="absolute top-6 right-6 flex items-center gap-3 z-10">
                <button
                    onClick={() => setLocale(locale === "ko" ? "en" : "ko")}
                    className="px-3 py-1.5 text-sm font-medium text-slate-gray dark:text-off-white hover:bg-space-blue/10 dark:hover:bg-cyan-mist/10 rounded-full transition-colors"
                >
                    🌐 {locale === "ko" ? "EN" : "KO"}
                </button>
                <button
                    onClick={toggleTheme}
                    className="p-2 text-slate-gray dark:text-off-white hover:bg-space-blue/10 dark:hover:bg-cyan-mist/10 rounded-full transition-colors"
                >
                    {theme === "dark" ? "☀️" : "🌙"}
                </button>
            </div>

            <motion.div
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ duration: 0.5 }}
                className="glass-effect relative z-10 w-full max-w-md rounded-2xl p-8 shadow-2xl"
            >
                <h1 className="mb-8 text-center text-3xl font-black text-space-blue dark:text-off-white">
                    {t("login.title")}
                </h1>

                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-gray dark:text-slate-300">
                            {t("login.userId")}
                        </label>
                        <input
                            type="text"
                            value={userId}
                            onChange={(e) => setUserId(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-space-blue/50 px-4 py-2 text-slate-gray dark:text-off-white focus:border-cyan-mist focus:outline-none focus:ring-2 focus:ring-cyan-mist/20"
                            required
                        />
                    </div>

                    <div>
                        <label className="mb-2 block text-sm font-medium text-slate-gray dark:text-slate-300">
                            {t("login.password")}
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-space-blue/50 px-4 py-2 text-slate-gray dark:text-off-white focus:border-cyan-mist focus:outline-none focus:ring-2 focus:ring-cyan-mist/20"
                            required
                        />
                    </div>

                    {error && (
                        <motion.div
                            initial={{ opacity: 0, y: -10 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="rounded-lg bg-red-50 dark:bg-red-900/20 p-3 text-sm text-red-600 dark:text-red-400"
                        >
                            {error}
                        </motion.div>
                    )}

                    <div className="flex gap-3">
                        <button
                            type="button"
                            onClick={() => router.push("/")}
                            className="flex-1 rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-space-blue/50 px-4 py-2 font-medium text-slate-gray dark:text-off-white transition-colors hover:bg-slate-50 dark:hover:bg-slate-700"
                        >
                            {t("documentModal.buttons.cancel")}
                        </button>
                        <button
                            type="submit"
                            disabled={isLoading}
                            className="flex-1 rounded-lg bg-gradient-to-r from-space-blue to-cyan-mist px-4 py-2 font-medium text-white shadow-lg transition-all hover:shadow-xl disabled:opacity-50"
                        >
                            {isLoading ? t("login.loggingIn") : t("login.loginButton")}
                        </button>
                    </div>
                </form>
            </motion.div>
        </div>
    );
}
