"use client";

import { Search } from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface SearchInputProps {
    onSearch?: (query: string) => void; // 검색 실행 콜백 함수
    className?: string; // 추가 스타일 클래스
}

/**
 * 메인 검색 입력 컴포넌트
 * 
 * 주요 기능:
 * - 검색어 입력 및 제출 (Enter 키 또는 버튼 클릭)
 * - 애니메이션 효과 (Framer Motion)
 * - Glassmorphism 스타일 적용
 */
export function SearchInput({ onSearch, className }: SearchInputProps) {
    const [query, setQuery] = useState("");
    const isCompact = className?.includes("h-");

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (query.trim() && onSearch) {
            onSearch(query);
        }
    };

    return (
        <motion.form
            initial={isCompact ? { opacity: 0 } : { y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.5, ease: "easeOut" }}
            onSubmit={handleSubmit}
            className={cn(
                "relative w-full max-w-2xl glass-effect rounded-2xl floating-shadow overflow-hidden p-1 transition-all focus-within:ring-2 focus-within:ring-cyan-mist/50",
                className
            )}
        >
            <div className={cn("flex items-center px-4 gap-3", isCompact ? "py-1" : "py-3")}>
                <Search className={cn("text-slate-gray", isCompact ? "w-4 h-4" : "w-6 h-6")} />
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="무엇이든 물어보세요..."
                    className={cn(
                        "flex-1 bg-transparent border-none outline-none text-slate-800 dark:text-off-white placeholder:text-slate-400",
                        isCompact ? "text-sm" : "text-lg"
                    )}
                />
                <button
                    type="submit"
                    className={cn(
                        "bg-space-blue text-off-white font-medium transition-all hover:bg-space-blue/90 active:scale-95",
                        isCompact ? "px-3 py-1 text-xs rounded-lg" : "px-6 py-2 rounded-xl"
                    )}
                >
                    {isCompact ? "검색" : "검색"}
                </button>
            </div>
        </motion.form>
    );
}
