"use client";

import { useEffect, useState } from "react";
import { Plus, Search, FileText, ArrowLeft } from "lucide-react";
import { motion } from "framer-motion";
import { DocumentModal } from "@/components/documents/DocumentModal";
import { DocumentDetailModal } from "@/components/documents/DocumentDetailModal";
import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { API_BASE_URL } from "@/lib/api";

interface Document {
    doc_id: string;
    title: string;
    creator: string;
    created_at: string;
    version: string;
    status: string;
}

export default function DocumentPage() {
    const [documents, setDocuments] = useState<Document[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState("");
    const [selectedDocId, setSelectedDocId] = useState<string | null>(null);
    const router = useRouter();

    const { user } = useAuth();

    const fetchDocuments = async () => {
        try {
            const headers: HeadersInit = {};
            if (user) {
                headers["X-User-Id"] = user.user_id;
                headers["X-Role"] = user.role;
            }

            const response = await fetch(`${API_BASE_URL}/documents/`, {
                headers: headers
            });
            if (response.ok) {
                const data = await response.json();
                setDocuments(data);
            }
        } catch (error) {
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchDocuments();
    }, [user]);

    const filteredDocuments = documents.filter((doc) =>
        doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        doc.creator.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getStatusBadgeClass = (status: string) => {
        switch (status) {
            case "Approved": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
            case "Pending": return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
            default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400";
        }
    };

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
                            <FileText size={28} className="text-cyan-mist" />
                            문서 관리
                        </h1>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="bg-space-blue hover:bg-space-blue/90 text-white px-6 py-3 rounded-xl font-medium flex items-center gap-2 transition-all shadow-lg hover:shadow-xl active:scale-95"
                    >
                        <Plus size={20} />
                        신규 문서 등록
                    </button>
                </div>
            </div>

            {/* 검색 및 필터 */}
            <div className="container mx-auto px-6 py-6">
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm p-4 mb-6 border border-slate-200 dark:border-slate-800 flex items-center gap-4">
                    <Search className="text-slate-400" />
                    <input
                        type="text"
                        placeholder="문서 제목, 작성자 검색..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 bg-transparent outline-none text-slate-800 dark:text-off-white placeholder:text-slate-400"
                    />
                </div>

                {/* 문서 목록 테이블 */}
                <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-sm border border-slate-200 dark:border-slate-800 overflow-hidden">
                    {isLoading ? (
                        <div className="p-12 text-center text-slate-400">로딩 중...</div>
                    ) : filteredDocuments.length === 0 ? (
                        <div className="p-12 text-center text-slate-400">문서가 없습니다.</div>
                    ) : (
                        <table className="w-full">
                            <thead className="bg-slate-50 dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">문서번호</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">제목</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">작성자</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">버전</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">상태</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">등록일</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-slate-600 dark:text-slate-300">액션</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                                {filteredDocuments.map((doc) => (
                                    <tr key={doc.doc_id} className="hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{doc.doc_id}</td>
                                        <td className="px-4 py-3 text-sm font-medium text-slate-800 dark:text-off-white">{doc.title}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{doc.creator}</td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">{doc.version}</td>
                                        <td className="px-4 py-3">
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadgeClass(doc.status)}`}>
                                                {doc.status}
                                            </span>
                                        </td>
                                        <td className="px-4 py-3 text-sm text-slate-600 dark:text-slate-400">
                                            {new Date(doc.created_at).toLocaleDateString("ko-KR")}
                                        </td>
                                        <td className="px-4 py-3">
                                            <button
                                                onClick={() => setSelectedDocId(doc.doc_id)}
                                                className="text-sm text-space-blue hover:text-cyan-mist font-medium transition-colors"
                                            >
                                                상세보기
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            <DocumentModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSuccess={() => {
                    setIsModalOpen(false);
                    fetchDocuments();
                }}
            />

            {selectedDocId && (
                <DocumentDetailModal
                    docId={selectedDocId}
                    onClose={() => setSelectedDocId(null)}
                />
            )}
        </div>
    );
}
