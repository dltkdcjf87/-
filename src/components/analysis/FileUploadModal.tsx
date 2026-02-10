"use client";

import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Upload, X, FileAudio, CheckCircle2, Loader2, AlertCircle, Sparkles, Brain } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { cn } from '@/lib/utils';

interface FileUploadModalProps {
    isOpen: boolean;
    onClose: () => void;
    onUploadSuccess: (id: string) => void;
}

type UploadStatus = 'idle' | 'uploading' | 'analyzing' | 'success' | 'error';

export const FileUploadModal = ({ isOpen, onClose, onUploadSuccess }: FileUploadModalProps) => {
    const [status, setStatus] = useState<UploadStatus>('idle');
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [progress, setProgress] = useState(0);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            if (selectedFile.type.startsWith('audio/') || selectedFile.name.endsWith('.mp3') || selectedFile.name.endsWith('.wav')) {
                setFile(selectedFile);
                setError(null);
            } else {
                setError("음성 파일(MP3, WAV 등)만 업로드 가능합니다.");
            }
        }
    };

    const handleUpload = async () => {
        if (!file) return;

        setStatus('uploading');
        setProgress(20);

        const formData = new FormData();
        formData.append('file', file);

        try {
            // 시뮬레이션: 업로드 중...
            const interval = setInterval(() => {
                setProgress(prev => (prev < 90 ? prev + 10 : prev));
            }, 500);

            const response = await fetch('http://localhost:8000/api/upload', {
                method: 'POST',
                body: formData,
            });

            clearInterval(interval);
            setProgress(100);

            if (!response.ok) {
                const errorData = await response.json();
                const detail = errorData.detail || "업로드 실패";
                setError(detail);
                throw new Error(detail);
            }

            const data = await response.json();

            // 시뮬레이션: AI 분석 중...
            setStatus('analyzing');
            await new Promise(resolve => setTimeout(resolve, 3000));

            setStatus('success');
            setTimeout(() => {
                onUploadSuccess(data.id);
                handleClose();
            }, 1500);

        } catch (err) {
            console.error(err);
            setStatus('error');
            setError("서버 연결에 실패했습니다. 다시 시도해 주세요.");
        }
    };

    const handleClose = () => {
        setStatus('idle');
        setFile(null);
        setError(null);
        setProgress(0);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                onClick={handleClose}
            />
            <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                exit={{ scale: 0.9, opacity: 0, y: 20 }}
                className="relative w-full max-w-lg"
            >
                <Card className="p-8 liquid-glass border-accent/20 shadow-2xl overflow-hidden relative">
                    <button
                        onClick={handleClose}
                        className="absolute right-4 top-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>

                    <div className="mb-8 text-center">
                        <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mx-auto mb-4">
                            <Upload className="w-8 h-8 text-accent" />
                        </div>
                        <h2 className="text-2xl font-bold">신규 상담 분석 업로드</h2>
                        <p className="text-sm text-foreground/40 mt-1">음성 파일을 업로드하여 AI 자동 평가를 시작합니다.</p>
                    </div>

                    <div className="space-y-6">
                        {status === 'idle' || status === 'error' ? (
                            <>
                                <div
                                    onClick={() => fileInputRef.current?.click()}
                                    className={cn(
                                        "border-2 border-dashed rounded-3xl p-10 text-center cursor-pointer transition-all bg-white/5",
                                        file ? "border-accent/40 bg-accent/5" : "border-white/10 hover:border-accent/20 hover:bg-white/10"
                                    )}
                                >
                                    <input
                                        type="file"
                                        className="hidden"
                                        ref={fileInputRef}
                                        onChange={handleFileChange}
                                        accept="audio/*"
                                    />
                                    {file ? (
                                        <div className="flex flex-col items-center">
                                            <div className="p-3 bg-accent rounded-xl mb-3 shadow-lg shadow-accent/20">
                                                <FileAudio className="w-6 h-6 text-white" />
                                            </div>
                                            <p className="text-sm font-bold truncate max-w-[250px]">{file.name}</p>
                                            <p className="text-[10px] text-foreground/40 mt-1">{(file.size / (1024 * 1024)).toFixed(2)} MB</p>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center">
                                            <Upload className="w-8 h-8 text-foreground/20 mb-3" />
                                            <p className="text-sm font-medium text-foreground/60">파일을 드래그하거나 클릭하여 선택</p>
                                            <p className="text-[10px] text-foreground/40 mt-1 uppercase tracking-tighter">MP3, WAV, M4A up to 50MB</p>
                                        </div>
                                    )}
                                </div>

                                {error && (
                                    <div className="flex items-center gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                                        <AlertCircle className="w-4 h-4 text-rose-500" />
                                        <p className="text-xs text-rose-500 font-medium">{error}</p>
                                    </div>
                                )}

                                <button
                                    onClick={handleUpload}
                                    disabled={!file}
                                    className="w-full py-4 bg-accent text-white rounded-2xl text-base font-black transition-all hover:scale-[1.02] active:scale-[0.98] shadow-xl shadow-accent/20 disabled:grayscale disabled:opacity-30"
                                >
                                    AI 분석 시작하기
                                </button>
                            </>
                        ) : (
                            <div className="py-10 text-center space-y-8">
                                <div className="relative w-32 h-32 mx-auto">
                                    <svg className="w-full h-full" viewBox="0 0 100 100">
                                        <circle
                                            className="text-white/5 stroke-current"
                                            strokeWidth="8"
                                            cx="50"
                                            cy="50"
                                            r="40"
                                            fill="transparent"
                                        />
                                        <motion.circle
                                            className="text-accent stroke-current"
                                            strokeWidth="8"
                                            strokeLinecap="round"
                                            cx="50"
                                            cy="50"
                                            r="40"
                                            fill="transparent"
                                            initial={{ pathLength: 0 }}
                                            animate={{ pathLength: progress / 100 }}
                                            transition={{ duration: 0.5 }}
                                        />
                                    </svg>
                                    <div className="absolute inset-0 flex flex-col items-center justify-center">
                                        {status === 'uploading' && <Upload className="w-8 h-8 text-accent animate-bounce" />}
                                        {status === 'analyzing' && <Brain className="w-8 h-8 text-accent animate-pulse" />}
                                        {status === 'success' && <CheckCircle2 className="w-10 h-10 text-emerald-500" />}
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <h3 className="text-lg font-bold">
                                        {status === 'uploading' && "상담 음성 업로드 중..."}
                                        {status === 'analyzing' && "AI 지능형 분석 수행 중..."}
                                        {status === 'success' && "분석 완료!"}
                                    </h3>
                                    <p className="text-sm text-foreground/40">
                                        {status === 'uploading' && "고해상도 음성 신호를 서버로 전송하고 있습니다."}
                                        {status === 'analyzing' && "Whisper STT 및 의도 파악, 감정 분석을 진행 중입니다."}
                                        {status === 'success' && "분석 결과가 데이터베이스에 안전하게 저장되었습니다."}
                                    </p>
                                </div>

                                {status === 'analyzing' && (
                                    <div className="flex items-center justify-center gap-4">
                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5 animate-pulse">
                                            <Sparkles className="w-3 h-3 text-accent" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Sentiment Analysis</span>
                                        </div>
                                        <div className="flex items-center gap-2 px-3 py-1.5 bg-white/5 rounded-full border border-white/5 animate-pulse delay-75">
                                            <Brain className="w-3 h-3 text-purple-500" />
                                            <span className="text-[10px] font-bold uppercase tracking-widest">Entity Extraction</span>
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </Card>
            </motion.div>
        </div>
    );
};
