"use client";

import { Navbar } from "@/components/ui/Navbar";
import { motion, AnimatePresence } from "framer-motion";
import { FileText, Database, Share2, Filter, ChevronRight, Loader2, X, UploadCloud, CheckCircle, AlertCircle, Folder } from "lucide-react";
import { cn } from "@/lib/utils";
import { QuickGraph } from "@/components/graph/QuickGraph";
import { useSearchParams } from "next/navigation";
import { useEffect, useState, Suspense } from "react";

import { API_BASE_URL } from "@/lib/api";

function SearchContent() {
    const searchParams = useSearchParams();
    const query = searchParams.get("q") || "";
    const [isLoading, setIsLoading] = useState(true);
    const [data, setData] = useState<{ ai_summary: string, results: any[] }>({ ai_summary: "", results: [] });

    useEffect(() => {
        const fetchData = async () => {
            if (!query) {
                setIsLoading(false);
                return;
            }
            setIsLoading(true);
            try {
                const response = await fetch(`${API_BASE_URL}/search?q=${encodeURIComponent(query)}`);
                if (!response.ok) {
                    throw new Error('Network response was not ok');
                }
                const result = await response.json();
                setData(result);
            } catch (error) {
                console.error("Search fetch error:", error);
                setData({ ai_summary: "검색 중 오류가 발생했습니다.", results: [] });
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, [query]);

    return (
        <div className="min-h-screen bg-off-white dark:bg-space-blue flex flex-col">
            <Navbar />

            <main className="flex-1 flex overflow-hidden">
                {/* Left Sidebar: Filters */}
                <aside className="w-64 border-r border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-8 hidden lg:flex">
                    <div className="flex items-center gap-2 text-slate-800 dark:text-off-white font-bold">
                        <Filter size={18} />
                        필터
                    </div>

                    <div className="flex flex-col gap-6">
                        <FilterGroup title="데이터 소스" items={["PLM", "ERP", "FileSystem", "PMS"]} />
                        <FilterGroup title="파일 유형" items={["PDF (도면)", "XLSX (BOM)", "DOCX", "Images"]} />
                        <FilterGroup title="생성 시기" items={["최근 1주일", "최근 1개월", "1년 이내"]} />
                    </div>
                </aside>

                {/* Center: Search Results & AI Summary */}
                <section className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
                    {isLoading ? (
                        <div className="flex-1 flex items-center justify-center text-slate-400 gap-2">
                            <Loader2 className="animate-spin" />
                            지식을 끌어올리는 중...
                        </div>
                    ) : (
                        <>
                            {/* AI Summary Section */}
                            <motion.div
                                initial={{ opacity: 0, y: 10 }}
                                animate={{ opacity: 1, y: 0 }}
                                className="glass-effect p-6 rounded-2xl border-l-4 border-cyan-mist"
                            >
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="h-2 w-2 rounded-full bg-cyan-mist animate-pulse" />
                                    <h2 className="text-sm font-bold text-cyan-mist uppercase tracking-wider">AI Summary</h2>
                                </div>
                                <p className="text-slate-700 dark:text-slate-300 leading-relaxed shadow-sm">
                                    {data.ai_summary}
                                </p>
                            </motion.div>

                            {/* Results Count */}
                            <div className="flex justify-between items-center text-sm text-slate-500">
                                <span>약 {data.results.length}개의 검색 결과</span>
                                <select className="bg-transparent border-none outline-none">
                                    <option>관련성순</option>
                                    <option>최신순</option>
                                </select>
                            </div>

                            {/* Result Cards */}
                            <div className="flex flex-col gap-4">
                                {data.results.map((res, idx) => (
                                    <SearchResultCard
                                        key={idx}
                                        type={res.source.type || "DOC"}
                                        title={res.source.title || "제목 없음"}
                                        id={res.id}
                                        desc={res.source.content || ""}
                                    />
                                ))}
                                {data.results.length === 0 && (
                                    <div className="text-center text-slate-500 py-10">
                                        검색 결과가 없습니다.
                                    </div>
                                )}
                            </div>
                        </>
                    )}
                </section>

                {/* Right Sidebar: Quick Preview & Graph */}
                <aside className="w-80 border-l border-slate-200 dark:border-slate-800 p-6 flex flex-col gap-6 hidden xl:flex">
                    <div className="flex items-center justify-between">
                        <h3 className="font-bold text-slate-800 dark:text-off-white">Quick View</h3>
                        <button className="text-slate-400 hover:text-cyan-mist transition-colors">
                            <Share2 size={18} />
                        </button>
                    </div>

                    <div className="aspect-square w-full rounded-xl bg-slate-200 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                        Image/Drawing Preview
                    </div>

                    <div className="flex flex-col gap-2">
                        <h4 className="text-sm font-bold text-slate-500">지식 관계망 (Neo4j)</h4>
                        <div className="h-48 w-full rounded-xl border border-dashed border-slate-300 dark:border-slate-700 overflow-hidden">
                            <QuickGraph />
                        </div>
                    </div>

                    <button className="w-full py-3 rounded-xl bg-space-blue text-off-white font-medium flex items-center justify-center gap-2 hover:bg-space-blue/90 transition-all">
                        상세 페이지 이동
                        <ChevronRight size={16} />
                    </button>
                </aside>
            </main>
        </div>
    );
}

export default function SearchPage() {
    return (
        <Suspense fallback={<div className="flex items-center justify-center min-h-screen"><Loader2 className="animate-spin" /></div>}>
            <SearchContent />
        </Suspense>
    );
}

function FilterGroup({ title, items }: { title: string, items: string[] }) {
    return (
        <div className="flex flex-col gap-3">
            <h4 className="text-xs font-bold text-slate-400 uppercase tracking-widest">{title}</h4>
            <div className="flex flex-col gap-2">
                {items.map(item => (
                    <label key={item} className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400 cursor-pointer hover:text-cyan-mist transition-colors">
                        <input type="checkbox" className="rounded border-slate-300 text-cyan-mist focus:ring-cyan-mist" />
                        {item}
                    </label>
                ))}
            </div>
        </div>
    );
}

function SearchResultCard({ type, title, id, desc }: { type: string, title: string, id: string, desc: string }) {
    return (
        <motion.div
            whileHover={{ scale: 1.01 }}
            className="glass-effect p-5 rounded-xl border border-transparent hover:border-cyan-mist/30 transition-all cursor-pointer group"
        >
            <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                    <div className={cn(
                        "p-1.5 rounded-lg",
                        type === "PLM" ? "bg-blue-100 text-blue-600" :
                            type === "ERP" ? "bg-amber-100 text-amber-600" :
                                "bg-cyan-100 text-cyan-600"
                    )}>
                        {type === "PLM" ? <Database size={16} /> : <FileText size={16} />}
                    </div>
                    <span className="text-xs font-bold text-slate-400">{type}</span>
                    <span className="text-xs text-slate-300 px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800">{id}</span>
                </div>
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-off-white group-hover:text-cyan-mist transition-colors mb-2">
                {title}
            </h3>
            <p className="text-sm text-slate-500 line-clamp-2 md:line-clamp-none">
                {desc}
            </p>
        </motion.div>
    );
}
