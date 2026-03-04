"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2, Tag, ArrowLeft, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useTranslations } from "next-intl";

interface DocumentType {
    type_id: string;
    name: string;
    description: string;
}

import { API_BASE_URL } from "@/lib/api";

export default function DocumentTypePage() {
    const [types, setTypes] = useState<DocumentType[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isCreating, setIsCreating] = useState(false);
    const [newType, setNewType] = useState({ type_id: "", name: "", description: "" });

    const router = useRouter();
    const { user } = useAuth();
    const t = useTranslations();

    useEffect(() => {
        if (user?.role !== "ADMIN") {
            router.push("/");
            return;
        }
        fetchTypes();
    }, [user]);

    const fetchTypes = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`${API_BASE_URL}/document-types/`);
            if (response.ok) {
                const data = await response.json();
                setTypes(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleCreateType = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await fetch(`${API_BASE_URL}/document-types/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(newType)
            });
            if (response.ok) {
                setNewType({ type_id: "", name: "", description: "" });
                setIsCreating(false);
                fetchTypes();
            }
        } catch (error) {
            console.error(error);
        }
    };

    const handleDeleteType = async (typeId: string) => {
        if (!confirm("정말 삭제하시겠습니까?")) return;
        try {
            const response = await fetch(`${API_BASE_URL}/document-types/${typeId}`, {
                method: "DELETE"
            });
            if (response.ok) {
                fetchTypes();
            }
        } catch (error) {
            console.error(error);
        }
    };

    if (user?.role !== "ADMIN") return null;

    return (
        <div className="min-h-screen bg-off-white dark:bg-space-blue">
            <div className="px-6 py-4 bg-white/50 dark:bg-space-blue/50 border-b border-slate-200 dark:border-slate-800">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                        <button
                            onClick={() => router.back()}
                            className="flex items-center gap-2 text-slate-gray dark:text-slate-300 hover:text-space-blue dark:hover:text-cyan-mist transition-colors"
                        >
                            <ArrowLeft size={20} />
                            뒤로가기
                        </button>
                        <h1 className="text-2xl font-bold text-slate-800 dark:text-off-white flex items-center gap-2">
                            <Tag size={28} className="text-purple-500" />
                            문서 유형 관리
                        </h1>
                    </div>
                    <button
                        onClick={() => setIsCreating(true)}
                        className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg active:scale-95"
                    >
                        <Plus size={20} />
                        신규 유형 추가
                    </button>
                </div>
            </div>

            <div className="container mx-auto px-6 py-8">
                {isCreating && (
                    <motion.div
                        initial={{ opacity: 0, y: -10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mb-8 p-6 bg-white dark:bg-slate-900 rounded-2xl border border-purple-100 dark:border-purple-900/30 shadow-xl"
                    >
                        <form onSubmit={handleCreateType} className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-400">ID (예: MANUAL)</label>
                                <input
                                    required
                                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                                    value={newType.type_id}
                                    onChange={e => setNewType({ ...newType, type_id: e.target.value.toUpperCase() })}
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-400">이름 (예: 매뉴얼)</label>
                                <input
                                    required
                                    className="px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                                    value={newType.name}
                                    onChange={e => setNewType({ ...newType, name: e.target.value })}
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs font-bold text-slate-400">설명</label>
                                <div className="flex gap-2">
                                    <input
                                        className="flex-1 px-4 py-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-transparent"
                                        value={newType.description}
                                        onChange={e => setNewType({ ...newType, description: e.target.value })}
                                    />
                                    <button type="submit" className="px-6 py-2 bg-purple-600 text-white rounded-lg font-bold">저장</button>
                                    <button type="button" onClick={() => setIsCreating(false)} className="px-4 py-2 text-slate-400">취소</button>
                                </div>
                            </div>
                        </form>
                    </motion.div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {isLoading ? (
                        <div className="col-span-full flex justify-center py-20"><Loader2 className="animate-spin text-purple-500" /></div>
                    ) : types.length === 0 ? (
                        <div className="col-span-full text-center py-20 text-slate-400">등록된 유형이 없습니다.</div>
                    ) : (
                        types.map(type => (
                            <motion.div
                                key={type.type_id}
                                whileHover={{ y: -5 }}
                                className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-100 dark:border-slate-800 shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
                            >
                                <div>
                                    <div className="flex items-center justify-between mb-2">
                                        <span className="px-2 py-1 rounded bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-400 text-xs font-bold">
                                            {type.type_id}
                                        </span>
                                        <button onClick={() => handleDeleteType(type.type_id)} className="text-slate-300 hover:text-red-500 transition-colors">
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-800 dark:text-white mb-2">{type.name}</h3>
                                    <p className="text-sm text-slate-500 dark:text-slate-400">{type.description || "설명 없음"}</p>
                                </div>
                            </motion.div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
}
