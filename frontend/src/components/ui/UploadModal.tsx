"use client";

import { useState, useRef } from "react";
import { X, UploadCloud, FileText, CheckCircle, AlertCircle, Loader2, Folder } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { API_BASE_URL } from "@/lib/api";

interface UploadModalProps {
    isOpen: boolean;    // 모달 표시 여부
    onClose: () => void; // 모달 닫기 핸들러
}

/**
 * 파일 및 폴더 일괄 업로드 모달 컴포넌트
 * 
 * 주요 기능:
 * 1. 개별 파일 선택 및 폴더 전체 선택 (Drag & Drop 미지원, 버튼 클릭 방식)
 * 2. 다양한 문서 포맷 지원 (PDF, Office, Image 등)
 * 3. 업로드 진행률 표시 (Progress Bar)
 * 4. 성공/실패 상태 피드백
 */
export function UploadModal({ isOpen, onClose }: UploadModalProps) {
    const [files, setFiles] = useState<File[]>([]); // 선택된 파일 목록
    const [isUploading, setIsUploading] = useState(false); // 업로드 진행 중 여부
    const [uploadProgress, setUploadProgress] = useState(0); // 0~100 퍼센트
    const [status, setStatus] = useState<"idle" | "success" | "error" | "partial">("idle"); // UI 상태
    const [message, setMessage] = useState(""); // 사용자 알림 메시지
    const fileInputRef = useRef<HTMLInputElement>(null);
    const folderInputRef = useRef<HTMLInputElement>(null);

    /**
     * 파일 선택 핸들러
     * 허용된 확장자만 필터링하여 상태에 저장합니다.
     */
    const handleFiles = (fileList: FileList | null) => {
        if (!fileList) return;

        // 지원하는 파일 확장자 목록
        const validExtensions = [
            '.pdf', '.txt',
            '.doc', '.docx',
            '.ppt', '.pptx',
            '.xls', '.xlsx',
            '.png', '.jpg', '.jpeg'
        ];

        // 대소문자 구분 없이 확장자 검사
        const validFiles = Array.from(fileList).filter(file =>
            validExtensions.some(ext => file.name.toLowerCase().endsWith(ext))
        );

        if (validFiles.length === 0) {
            setStatus("error");
            setMessage("지원되는 파일 형식이 아닙니다.");
            setFiles([]);
            return;
        }

        setFiles(validFiles);
        setStatus("idle");
        setMessage(`${validFiles.length}개의 파일을 선택했습니다.`);
    };

    /**
     * 업로드 실행 핸들러
     * 선택된 파일들을 순차적으로 서버에 전송합니다.
     */
    const handleUpload = async () => {
        if (files.length === 0) return;

        setIsUploading(true);
        setStatus("idle");
        setUploadProgress(0);

        let successCount = 0;
        let failCount = 0;

        // 파일을 하나씩 순회하며 업로드 (병렬 처리 시 서버 부하 고려하여 순차 처리)
        for (let i = 0; i < files.length; i++) {
            const file = files[i];
            const formData = new FormData();
            formData.append("file", file);

            try {
                // 백엔드 API 호출
                const response = await fetch(`${API_BASE_URL}/upload`, {
                    method: "POST",
                    body: formData,
                });

                if (response.ok) {
                    successCount++;
                } else {
                    failCount++;
                }
            } catch (error) {
                console.error(error);
                failCount++;
            }

            // 진행률 업데이트
            setUploadProgress(Math.round(((i + 1) / files.length) * 100));
        }

        setIsUploading(false);

        // 최종 결과에 따른 상태 메시지 설정
        if (failCount === 0) {
            setStatus("success");
            setMessage(`${successCount}개의 파일 등록 완료!`);
            setFiles([]); // 성공 시 목록 초기화
        } else if (successCount > 0) {
            setStatus("partial");
            setMessage(`${successCount}개 성공, ${failCount}개 실패`);
            setFiles([]);
        } else {
            setStatus("error");
            setMessage("모든 파일 업로드에 실패했습니다.");
            setFiles([]);
        }
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="w-full max-w-lg bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-6 border border-slate-200 dark:border-slate-700"
                >
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-xl font-bold text-slate-800 dark:text-off-white">문서 일괄 등록 (RAG)</h2>
                        <button onClick={onClose} className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200">
                            <X size={20} />
                        </button>
                    </div>

                    <div className="flex flex-col gap-4">
                        <div className="flex gap-4">
                            {/* 파일 선택 버튼 */}
                            <div
                                onClick={() => fileInputRef.current?.click()}
                                className="flex-1 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                            >
                                <div className="h-10 w-10 rounded-full bg-cyan-mist/10 flex items-center justify-center text-cyan-mist">
                                    <FileText size={20} />
                                </div>
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">파일 선택</span>
                                <input
                                    ref={fileInputRef}
                                    type="file"
                                    multiple
                                    className="hidden"
                                    accept=".pdf,.txt,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg"
                                    onChange={(e) => handleFiles(e.target.files)}
                                />
                            </div>

                            {/* 폴더 선택 버튼 */}
                            <div
                                onClick={() => folderInputRef.current?.click()}
                                className="flex-1 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-6 flex flex-col items-center justify-center text-center gap-2 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors cursor-pointer"
                            >
                                <div className="h-10 w-10 rounded-full bg-blue-500/10 flex items-center justify-center text-blue-500">
                                    <Folder size={20} />
                                </div>
                                <span className="text-sm font-medium text-slate-600 dark:text-slate-300">폴더 선택</span>
                                <input
                                    ref={folderInputRef}
                                    type="file"
                                    className="hidden"
                                    // @ts-ignore
                                    webkitdirectory=""
                                    directory=""
                                    onChange={(e) => handleFiles(e.target.files)}
                                />
                            </div>
                        </div>

                        <div className="text-center text-xs text-slate-400">
                            지원: PDF, Office(Word, PPT, Excel), TXT, 이미지(PNG, JPG)
                        </div>

                        {/* 선택된 파일 정보 및 상태 메시지 */}
                        {(files.length > 0 || message) && (
                            <div className={`p-3 rounded-lg flex items-center gap-2 text-sm ${status === "success" ? "bg-green-50 text-green-600 dark:bg-green-900/20" :
                                status === "error" ? "bg-red-50 text-red-600 dark:bg-red-900/20" :
                                    status === "partial" ? "bg-yellow-50 text-yellow-600 dark:bg-yellow-900/20" :
                                        "bg-slate-100 text-slate-600 dark:bg-slate-800"
                                }`}>
                                {status === "success" && <CheckCircle size={16} />}
                                {status === "error" && <AlertCircle size={16} />}
                                {status === "partial" && <AlertCircle size={16} />}
                                {message}
                            </div>
                        )}

                        {/* 진행률 바 */}
                        {isUploading && (
                            <div className="w-full bg-slate-200 dark:bg-slate-700 rounded-full h-2.5 overflow-hidden">
                                <div
                                    className="bg-space-blue h-2.5 rounded-full transition-all duration-300"
                                    style={{ width: `${uploadProgress}%` }}
                                />
                            </div>
                        )}

                        <button
                            onClick={handleUpload}
                            disabled={files.length === 0 || isUploading}
                            className={`w-full py-3 rounded-xl font-bold text-white flex items-center justify-center gap-2 transition-all ${files.length === 0 || isUploading
                                ? "bg-slate-300 dark:bg-slate-700 cursor-not-allowed"
                                : "bg-space-blue hover:bg-space-blue/90"
                                }`}
                        >
                            {isUploading ? (
                                <>
                                    <Loader2 className="animate-spin" size={18} />
                                    {uploadProgress}% 처리 중...
                                </>
                            ) : (
                                `일괄 등록하기 (${files.length}개)`
                            )}
                        </button>
                    </div>
                </motion.div>
            </div>
        </AnimatePresence>
    );
}
