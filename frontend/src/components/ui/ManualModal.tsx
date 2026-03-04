"use client";

import { X, HelpCircle, BookOpen, Search, Brain, FileText, Settings, LogIn, ChevronRight } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useTranslations } from "next-intl";
import { usePathname } from "next/navigation";

interface ManualModalProps {
    isOpen: boolean;
    onClose: () => void;
}

/**
 * 전역 사용자 매뉴얼 모달 컴포넌트
 * 현재 경로(pathname)에 따라 적절한 매뉴얼 콘텐츠를 표시합니다.
 */
export function ManualModal({ isOpen, onClose }: ManualModalProps) {
    const t = useTranslations("manual");
    const pathname = usePathname();

    // 경로에 따른 매뉴얼 키 결정
    const getManualKey = () => {
        if (pathname === "/" || pathname === "/ko" || pathname === "/en") return "home";
        if (pathname.includes("/search")) return "search";
        if (pathname.includes("/documents")) return "documents";
        if (pathname.includes("/admin/types")) return "adminTypes";
        if (pathname.includes("/login")) return "login";
        return "home";
    };

    const key = getManualKey();

    // 아이콘 매핑
    const getIcon = (key: string) => {
        switch (key) {
            case "home": return <Search className="text-cyan-mist" size={24} />;
            case "search": return <Brain className="text-purple-500" size={24} />;
            case "documents": return <FileText className="text-blue-500" size={24} />;
            case "adminTypes": return <Settings className="text-slate-500" size={24} />;
            case "login": return <LogIn className="text-orange-500" size={24} />;
            default: return <BookOpen className="text-cyan-mist" size={24} />;
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60 backdrop-blur-md p-4">
                <motion.div
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 20, scale: 0.95 }}
                    className="w-full max-w-2xl bg-white dark:bg-slate-900 rounded-3xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-800"
                >
                    {/* Header */}
                    <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/50">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-2xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center">
                                <HelpCircle className="text-space-blue dark:text-cyan-mist" size={24} />
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-800 dark:text-off-white">
                                    {t("title")}
                                </h2>
                                <p className="text-xs text-slate-500 dark:text-slate-400 font-medium uppercase tracking-widest">
                                    System Guide
                                </p>
                            </div>
                        </div>
                        <button
                            onClick={onClose}
                            className="h-10 w-10 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-8">
                        <div className="flex items-center gap-4 mb-6 p-4 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                            <div className="h-12 w-12 rounded-xl bg-white dark:bg-slate-900 shadow-sm flex items-center justify-center">
                                {getIcon(key)}
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 dark:text-white">
                                {t(`${key}.title`)}
                            </h3>
                        </div>

                        <div className="prose dark:prose-invert max-w-none">
                            <div className="space-y-4 text-slate-600 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                                {t(`${key}.content`)}
                            </div>
                        </div>

                        {/* Footer / Quick Tips */}
                        <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Quick Tips</span>
                                <div className="flex gap-2">
                                    <span className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 text-[10px] font-mono text-slate-500">ESC to close</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Bottom Action */}
                    <div className="p-6 bg-slate-50 dark:bg-slate-800/30 flex justify-end">
                        <button
                            onClick={onClose}
                            className="px-6 py-2.5 bg-space-blue text-white rounded-xl font-bold hover:bg-space-blue/90 transition-all shadow-lg hover:shadow-space-blue/20"
                        >
                            {t("close")}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
