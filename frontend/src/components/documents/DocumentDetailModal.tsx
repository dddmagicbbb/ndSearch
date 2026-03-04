"use client";

import { useEffect, useState } from "react";
import { X, FileText, Calendar, User, Tag, Clock, Download, ChevronRight, Edit3, CheckCircle, XCircle, Send } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";
import { useLanguage } from "@/context/LanguageContext";
import { useTranslations } from "next-intl";
import { DocumentModal } from "./DocumentModal";
import { API_BASE_URL } from "@/lib/api";

interface DocumentAttachment {
    original_name: string;
    stored_name: string;
    path: string;
    size: number;
    extension: string;
}

interface DocumentVersion {
    version: string;
    status: string;
    uploaded_at: string;
    attachments?: DocumentAttachment[];
    remarks?: string;
}

interface DocumentDetail {
    doc_id: string;
    title: string;
    creator: string;
    created_at: string;
    type_id: string;
    versions: DocumentVersion[];
}

interface DocumentDetailModalProps {
    docId: string | null;
    onClose: () => void;
}

/**
 * 문서 상세 보기 모달
 * 
 * 주요 기능:
 * - 문서 기본 정보 표시 (제목, 유형, 작성자, 생성일)
 * - 버전 이력 타임라인 표시
 * - 각 버전별 상태 및 파일 다운로드 제공
 */
export function DocumentDetailModal({ docId, onClose }: DocumentDetailModalProps) {
    const [document, setDocument] = useState<DocumentDetail | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState("");
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);

    const { user } = useAuth();
    const { locale } = useLanguage();
    const t = useTranslations();

    useEffect(() => {
        if (docId) {
            fetchDocumentDetail();
        } else {
            setDocument(null);
        }
    }, [docId]);

    const handleUpdateStatus = async (newStatus: string) => {
        if (!docId || !document) return;

        try {
            const currentVersion = document.versions[0]?.version;
            const response = await fetch(`${API_BASE_URL}/documents/${docId}/versions/${currentVersion}/status`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "X-Role": user?.role || ""
                },
                body: JSON.stringify({ status: newStatus })
            });

            if (response.ok) {
                fetchDocumentDetail(); // 리프레시
                alert(`상태가 ${newStatus}로 변경되었습니다.`);
            } else {
                const err = await response.json();
                alert(err.detail || t("documents.errorStatus"));
            }
        } catch (err) {
            console.error(err);
            alert(t("common.error"));
        }
    };

    const fetchDocumentDetail = async () => {
        setIsLoading(true);
        setError("");
        try {
            const response = await fetch(`${API_BASE_URL}/documents/${docId}`);
            if (response.ok) {
                const data = await response.json();
                setDocument(data);
            } else {
                throw new Error(t("documents.errorFetch"));
            }
        } catch (err: any) {
            setError(err.message);
        } finally {
            setIsLoading(false);
        }
    };

    if (!docId) return null;

    const getStatusColor = (status: string) => {
        switch (status) {
            case "Approved": return "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400";
            case "Pending": return "bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-400";
            default: return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400";
        }
    };

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl overflow-hidden border border-slate-200 dark:border-slate-700 max-h-[90vh] flex flex-col"
                >
                    {/* Header */}
                    <div className="flex justify-between items-center p-6 border-b border-slate-100 dark:border-slate-800">
                        <div className="flex items-center gap-3">
                            <h2 className="text-xl font-bold text-slate-800 dark:text-off-white flex items-center gap-2">
                                <FileText className="text-space-blue" size={24} />
                                {t("documents.detailTitle")}
                            </h2>
                            {document && document.versions && document.versions.length > 0 && (
                                <span className={`px-2 py-1 rounded-full text-xs font-bold ${getStatusColor(document.versions[0]?.status || "")}`}>
                                    {document.versions[0]?.status}
                                </span>
                            )}
                        </div>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                            <X size={24} />
                        </button>
                    </div>

                    {/* Content */}
                    <div className="p-6 overflow-y-auto flex-1">
                        {isLoading ? (
                            <div className="flex items-center justify-center h-40 text-slate-500">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-space-blue mr-3"></div>
                                {t("common.loading")}
                            </div>
                        ) : error ? (
                            <div className="text-red-500 text-center py-10">{error}</div>
                        ) : document && (
                            <div className="space-y-8">
                                {/* Basic Info */}
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 bg-slate-50 dark:bg-slate-800/50 rounded-2xl border border-slate-100 dark:border-slate-800">
                                    <div className="col-span-1 md:col-span-2">
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">{t("documents.title")}</label>
                                        <h3 className="text-xl font-bold text-slate-800 dark:text-white break-keep">{document.title}</h3>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block flex items-center gap-1">
                                            <Tag size={12} /> {t("documents.type")}
                                        </label>
                                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300 text-sm font-medium">
                                            {document.type_id}
                                        </span>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block flex items-center gap-1">
                                            <User size={12} /> {t("documents.creator")}
                                        </label>
                                        <p className="text-slate-700 dark:text-slate-300 font-medium">{document.creator}</p>
                                    </div>
                                    <div>
                                        <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block flex items-center gap-1">
                                            <Calendar size={12} /> {t("documents.createdAt")}
                                        </label>
                                        <p className="text-slate-700 dark:text-slate-300">
                                            {document.created_at ? new Date(document.created_at).toLocaleDateString() : "-"}
                                        </p>
                                    </div>
                                </div>

                                {document.versions && document.versions.length > 0 && (
                                    <div className="flex flex-wrap gap-3">
                                        {/* 수정 버튼: Admin이거나 본인이 등록한 건 (Approved 수정 시 신규 버전 생성 유의) */}
                                        {(user?.role === "ADMIN" || user?.name === document.creator) && document.versions[0]?.status !== "Pending" && (
                                            <button
                                                onClick={() => setIsEditModalOpen(true)}
                                                className="px-4 py-2 bg-space-blue text-white rounded-lg font-medium hover:bg-space-blue/90 transition-all flex items-center gap-2"
                                            >
                                                <Edit3 size={16} />
                                                {document.versions[0]?.status === "Approved" ? "개정하기 (신규 버전)" : "수정하기"}
                                            </button>
                                        )}

                                        {/* 승인/반려 버튼: Admin 전용, Pending 상태일 때 */}
                                        {user?.role === "ADMIN" && document.versions[0]?.status === "Pending" && (
                                            <>
                                                <button
                                                    onClick={() => handleUpdateStatus("Approved")}
                                                    className="px-4 py-2 bg-green-500 text-white rounded-lg font-medium hover:bg-green-600 transition-all flex items-center gap-2"
                                                >
                                                    <CheckCircle size={16} />
                                                    승인
                                                </button>
                                                <button
                                                    onClick={() => handleUpdateStatus("Rejected")}
                                                    className="px-4 py-2 bg-red-500 text-white rounded-lg font-medium hover:bg-red-600 transition-all flex items-center gap-2"
                                                >
                                                    <XCircle size={16} />
                                                    반려
                                                </button>
                                            </>
                                        )}

                                        {/* 승인 요청 버튼: 본인이 등록한 Draft 건 */}
                                        {user?.name === document.creator && document.versions[0]?.status === "Draft" && (
                                            <button
                                                onClick={() => handleUpdateStatus("Pending")}
                                                className="px-4 py-2 bg-amber-500 text-white rounded-lg font-medium hover:bg-amber-600 transition-all flex items-center gap-2"
                                            >
                                                <Send size={16} />
                                                승인 요청
                                            </button>
                                        )}
                                    </div>
                                )}

                                {document.versions && document.versions.length > 0 && (
                                    <DocumentModal
                                        isOpen={isEditModalOpen}
                                        onClose={() => setIsEditModalOpen(false)}
                                        onSuccess={() => {
                                            setIsEditModalOpen(false);
                                            fetchDocumentDetail();
                                        }}
                                        mode={document.versions[0]?.status === "Approved" ? "revise" : "update"}
                                        docId={document.doc_id}
                                        initialData={{
                                            title: document.title,
                                            type_id: document.type_id,
                                            version: document.versions[0]?.version,
                                            remarks: document.versions[0]?.remarks || ""
                                        }}
                                    />
                                )}

                                <div>
                                    <h4 className="text-lg font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2">
                                        <Clock size={20} className="text-slate-400" />
                                        {t("documents.versionHistory")} ({document.versions?.length || 0})
                                    </h4>

                                    <div className="relative border-l-2 border-slate-100 dark:border-slate-800 ml-3 space-y-8 pb-4">
                                        {document.versions && document.versions.map((ver, index) => (
                                            <div key={index} className="relative pl-8">
                                                {/* Timeline Dot */}
                                                <div className="absolute -left-[9px] top-1 w-4 h-4 rounded-full border-2 border-white dark:border-slate-900 bg-space-blue shadow-sm" />

                                                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
                                                        <div className="flex items-center gap-3">
                                                            <span className="text-lg font-bold text-space-blue font-mono">{ver.version}</span>
                                                            <span className={`px-2 py-0.5 rounded text-xs font-medium ${getStatusColor(ver.status)}`}>
                                                                {ver.status}
                                                            </span>
                                                        </div>
                                                        <span className="text-xs text-slate-400">
                                                            {ver.uploaded_at ? new Date(ver.uploaded_at).toLocaleString() : ""}
                                                        </span>
                                                    </div>

                                                    {ver.remarks && (
                                                        <p className="text-slate-600 dark:text-slate-400 text-sm mb-3 bg-slate-50 dark:bg-slate-900/50 p-2 rounded-lg">
                                                            {ver.remarks}
                                                        </p>
                                                    )}

                                                    {ver.attachments && ver.attachments.length > 0 && (
                                                        <div className="border-t border-slate-100 dark:border-slate-700 pt-3 mt-3 flex flex-col gap-2">
                                                            {ver.attachments.map((attach: DocumentAttachment, aIdx: number) => (
                                                                <div key={aIdx} className="flex items-center justify-between">
                                                                    <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300 overflow-hidden">
                                                                        <FileText size={16} className="text-slate-400 shrink-0" />
                                                                        <span className="truncate">{attach.original_name}</span>
                                                                        <span className="text-xs text-slate-400 shrink-0">({(attach.size ? attach.size / 1024 : 0).toFixed(1)} KB)</span>
                                                                    </div>
                                                                    <a
                                                                        href={`${API_BASE_URL}/documents/attachments/${attach.stored_name}`}
                                                                        className="flex items-center gap-1 text-xs font-bold text-space-blue hover:underline shrink-0"
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                    >
                                                                        <Download size={14} />
                                                                        {t("documents.download")}
                                                                    </a>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
