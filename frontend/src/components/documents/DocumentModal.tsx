"use client";

import { useState, useEffect } from "react";
import { X, FileText, CheckCircle, AlertCircle, Loader2, UploadCloud, ChevronRight, ChevronDown } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useAuth } from "@/context/AuthContext";

interface DocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
}

import { API_BASE_URL } from "@/lib/api";

interface DocumentType {
    type_id: string;
    name: string;
}

interface DocumentModalProps {
    isOpen: boolean;
    onClose: () => void;
    onSuccess: () => void;
    mode?: "create" | "revise" | "update";
    docId?: string;
    initialData?: {
        title: string;
        type_id: string;
        version: string;
        remarks: string;
    };
}

export function DocumentModal({ isOpen, onClose, onSuccess, mode = "create", docId, initialData }: DocumentModalProps) {
    const { user } = useAuth();
    const [title, setTitle] = useState("");
    const [creator, setCreator] = useState("");
    const [remarks, setRemarks] = useState("");
    const [files, setFiles] = useState<FileList | null>(null);
    const [typeId, setTypeId] = useState("DESIGN");
    const [version, setVersion] = useState("v1.0");
    const [docTypes, setDocTypes] = useState<DocumentType[]>([]);

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [status, setStatus] = useState<"idle" | "success" | "error">("idle");
    const [message, setMessage] = useState("");

    // 문서 유형 불러오기
    useEffect(() => {
        const fetchTypes = async () => {
            try {
                const response = await fetch(`${API_BASE_URL}/document-types/`);
                if (response.ok) {
                    const data = await response.json();
                    setDocTypes(data);
                }
            } catch (err) {
                console.error("Failed to fetch types", err);
            }
        };
        fetchTypes();
    }, []);

    // 모달이 열릴 때 데이터 설정
    useEffect(() => {
        if (isOpen) {
            if (mode === "create") {
                resetForm();
                if (user) setCreator(user.name);
            } else if (initialData) {
                setTitle(initialData.title);
                setTypeId(initialData.type_id);
                setRemarks(initialData.remarks || "");
                setCreator(user?.name || "");

                // 개정 시에는 버전 자동 제안 (예: v1.0 -> v1.1)
                if (mode === "revise") {
                    const currentVer = initialData.version || "v1.0";
                    const major = currentVer.replace('v', '').split('.')[0];
                    const minor = currentVer.replace('v', '').split('.')[1] || '0';
                    setVersion(`v${major}.${parseInt(minor) + 1}`);
                } else {
                    setVersion(initialData.version);
                }
            }
        }
    }, [isOpen, mode, initialData, user]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setStatus("idle");

        const formData = new FormData();

        if (mode === "create") {
            formData.append("title", title);
            formData.append("creator", creator);
            formData.append("type_id", typeId);
        } else if (mode === "revise") {
            formData.append("version", version);
            formData.append("status", "Pending"); // 개정 시 바로 승인 요청 상태로
        }

        formData.append("remarks", remarks);

        if (files) {
            Array.from(files).forEach((file) => {
                formData.append("files", file);
            });
        }

        try {
            const headers: HeadersInit = {};
            if (user) {
                headers["X-User-Id"] = user.user_id;
                headers["X-Role"] = user.role;
            }

            // 모드에 따라 엔드포인트 선택
            const url = mode === "create"
                ? `${API_BASE_URL}/documents/`
                : `${API_BASE_URL}/documents/${docId}/versions`;

            const response = await fetch(url, {
                method: "POST",
                headers: headers,
                body: formData,
            });

            if (response.ok) {
                setStatus("success");
                setMessage(mode === "create" ? "문서가 성공적으로 등록되었습니다." : "새로운 버전이 등록되었습니다.");
                setTimeout(() => {
                    onSuccess();
                    onClose();
                    resetForm();
                }, 1500);
            } else {
                const errorData = await response.json();
                throw new Error(errorData.detail || "문서 처리 실패");
            }
        } catch (error) {
            console.error(error);
            setStatus("error");
            setMessage(error instanceof Error ? error.message : "오류가 발생했습니다.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const resetForm = () => {
        setTitle("");
        setRemarks("");
        setFiles(null);
        setTypeId("DESIGN");
        setVersion("v1.0");
        setStatus("idle");
        setMessage("");
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-md bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-700 max-h-[90vh] overflow-y-auto"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-off-white flex items-center gap-2">
                            <FileText className="text-space-blue" size={24} />
                            {mode === "create" ? "신규 문서 등록" : mode === "revise" ? "문서 개정 (신규 버전)" : "문서 수정"}
                        </h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                            <X size={20} />
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
                        {mode === "create" ? (
                            <>
                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">문서 제목</label>
                                    <input
                                        type="text"
                                        value={title}
                                        onChange={(e) => setTitle(e.target.value)}
                                        required
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-space-blue outline-none text-slate-800 dark:text-slate-200"
                                        placeholder="예: 2024년도 프로젝트 계획서"
                                    />
                                </div>

                                <div className="flex flex-col gap-1">
                                    <label className="text-sm font-medium text-slate-600 dark:text-slate-300">문서 유형</label>
                                    <select
                                        value={typeId}
                                        onChange={(e) => setTypeId(e.target.value)}
                                        className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-space-blue outline-none text-slate-800 dark:text-slate-200"
                                    >
                                        {docTypes.map(t => (
                                            <option key={t.type_id} value={t.type_id}>{t.name}</option>
                                        ))}
                                        {docTypes.length === 0 && (
                                            <>
                                                <option value="DESIGN">설계서</option>
                                                <option value="MANUAL">매뉴얼</option>
                                                <option value="REPORT">보고서</option>
                                            </>
                                        )}
                                    </select>
                                </div>
                            </>
                        ) : (
                            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-xl mb-2">
                                <p className="text-xs text-slate-400 uppercase font-bold mb-1">대상 문서</p>
                                <p className="font-bold text-slate-800 dark:text-white truncate">{title}</p>
                                {mode === "revise" && (
                                    <div className="mt-2 flex items-center gap-2">
                                        <span className="text-xs text-slate-500">현재: {initialData?.version}</span>
                                        <ChevronRight size={12} className="text-slate-300" />
                                        <span className="text-xs font-bold text-space-blue">개정: {version}</span>
                                    </div>
                                )}
                            </div>
                        )}

                        {mode === "revise" && (
                            <div className="flex flex-col gap-1">
                                <label className="text-sm font-medium text-slate-600 dark:text-slate-300">새 버전 번호</label>
                                <input
                                    type="text"
                                    value={version}
                                    onChange={(e) => setVersion(e.target.value)}
                                    required
                                    className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-space-blue outline-none text-slate-800 dark:text-slate-200"
                                />
                            </div>
                        )}

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">작성자</label>
                            <input
                                type="text"
                                value={creator}
                                readOnly
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-slate-100 dark:bg-slate-800 text-slate-500 outline-none"
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">첨부 파일 {mode !== "create" && "(필수)"}</label>
                            <div className="relative border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-xl p-4 transition-colors hover:border-space-blue">
                                <input
                                    type="file"
                                    multiple
                                    required={mode !== "create"}
                                    onChange={(e) => setFiles(e.target.files)}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                <div className="text-center">
                                    <UploadCloud className="mx-auto text-space-blue mb-2" size={24} />
                                    <p className="text-sm text-slate-500 dark:text-slate-400">
                                        {files && files.length > 0 ? (
                                            <span className="text-space-blue font-bold">{files.length}개 파일 선택됨</span>
                                        ) : (
                                            "클릭하여 파일 업로드 (다중 선택 가능)"
                                        )}
                                    </p>
                                </div>
                            </div>
                            {files && files.length > 0 && (
                                <ul className="mt-2 space-y-1">
                                    {Array.from(files).map((f, i) => (
                                        <li key={i} className="text-xs text-slate-500 flex items-center gap-1">
                                            <CheckCircle size={10} className="text-green-500" />
                                            {f.name} ({(f.size / 1024).toFixed(1)} KB)
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-slate-600 dark:text-slate-300">비고 / 개정 사유</label>
                            <textarea
                                value={remarks}
                                onChange={(e) => setRemarks(e.target.value)}
                                required={mode === "revise"}
                                className="w-full px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-600 bg-transparent focus:ring-2 focus:ring-space-blue outline-none resize-none h-24 text-slate-800 dark:text-slate-200"
                                placeholder={mode === "revise" ? "개정 사유를 입력하세요" : "문서에 대한 설명을 입력하세요"}
                            />
                        </div>

                        {message && (
                            <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${status === "success" ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
                                }`}>
                                {status === "success" ? <CheckCircle size={16} /> : <AlertCircle size={16} />}
                                {message}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="w-full py-3 mt-2 rounded-xl font-bold text-white bg-space-blue hover:bg-space-blue/90 disabled:opacity-70 flex items-center justify-center gap-2 transition-all shadow-lg hover:shadow-xl active:scale-95"
                        >
                            {isSubmitting && <Loader2 className="animate-spin" size={18} />}
                            {isSubmitting ? "처리 중..." : mode === "create" ? "문서 생성" : mode === "revise" ? "개정 요청" : "수정 완료"}
                        </button>
                    </form>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
