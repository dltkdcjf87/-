"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { X, FileText, CheckCircle2, Loader2, Download, Share2, ClipboardCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface ReportModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const ReportModal = ({ isOpen, onClose }: ReportModalProps) => {
    const [step, setStep] = useState(0);
    const [statusMessage, setStatusMessage] = useState<string | null>(null);
    const steps = [
        "상담 데이터 수집 중...",
        "AI 감정 분석 엔진 가동...",
        "XAI 평가 근거 생성 중...",
        "리포트 디자인 레이아웃 구성...",
        "최종 리포트 생성 완료!"
    ];

    useEffect(() => {
        if (isOpen) {
            setStep(0);
            setStatusMessage(null);
            const timer = setInterval(() => {
                setStep((prev) => {
                    if (prev >= steps.length - 1) {
                        clearInterval(timer);
                        return prev;
                    }
                    return prev + 1;
                });
            }, 800);
            return () => clearInterval(timer);
        }
    }, [isOpen]);

    const handleDownload = () => {
        // 실제 파일 다운로드 시뮬레이션
        const reportContent = `AI QA Connect 분석 리포트\n일시: ${new Date().toLocaleString()}\n평가 점수: 92점\n핵심 요약: 배송 지연에 대한 신속한 대응 및 보상 안내 완료.`;
        const blob = new Blob([reportContent], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `AI_QA_Report_${new Date().getTime()}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);

        showStatus("리포트가 다운로드 폴더에 저장되었습니다.");
    };

    const handleShare = () => {
        // 클립보드 복사 시뮬레이션
        const shareUrl = `https://ai-qa-connect.io/reports/share/${new Date().getTime()}`;
        navigator.clipboard.writeText(shareUrl);
        showStatus("리포트 공유 링크가 클립보드에 복사되었습니다.");
    };

    const showStatus = (msg: string) => {
        setStatusMessage(msg);
        setTimeout(() => setStatusMessage(null), 3000);
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                    onClick={onClose}
                />
                <motion.div
                    initial={{ scale: 0.9, opacity: 0, y: 20 }}
                    animate={{ scale: 1, opacity: 1, y: 0 }}
                    exit={{ scale: 0.9, opacity: 0, y: 20 }}
                    className="relative w-full max-w-lg"
                >
                    <Card className="p-8 liquid-glass border-white/10 shadow-2xl overflow-hidden">
                        <button
                            onClick={onClose}
                            className="absolute right-4 top-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>

                        <div className="flex flex-col items-center text-center">
                            <div className="w-16 h-16 bg-accent/20 rounded-2xl flex items-center justify-center mb-6">
                                {step < steps.length - 1 ? (
                                    <Loader2 className="w-8 h-8 text-accent animate-spin" />
                                ) : (
                                    <CheckCircle2 className="w-8 h-8 text-emerald-500 animate-in zoom-in duration-500" />
                                )}
                            </div>

                            <h2 className="text-2xl font-bold mb-2">상담 품질 분석 리포트</h2>
                            <p className="text-foreground/40 text-sm mb-8">
                                {step < steps.length - 1 ? "AI가 데이터를 요약하고 점수를 산출하고 있습니다." : "분석이 완료되었습니다. 리포트를 확인해 보세요."}
                            </p>

                            <div className="w-full space-y-4 mb-8 text-left">
                                {steps.map((s, i) => (
                                    <div key={i} className={`flex items-center gap-3 transition-opacity duration-300 ${i <= step ? 'opacity-100' : 'opacity-20'}`}>
                                        {i < step ? (
                                            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                                        ) : i === step && step < steps.length - 1 ? (
                                            <Loader2 className="w-4 h-4 text-accent animate-spin" />
                                        ) : (
                                            <div className="w-4 h-4 rounded-full border border-white/20" />
                                        )}
                                        <span className={`text-sm ${i === step ? 'font-bold text-accent' : ''}`}>{s}</span>
                                    </div>
                                ))}
                            </div>

                            {step === steps.length - 1 && (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="flex flex-col gap-4 w-full"
                                >
                                    <div className="flex gap-3 w-full">
                                        <button
                                            onClick={handleShare}
                                            className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-white/10 transition-all"
                                        >
                                            <Share2 className="w-4 h-4" /> 공유하기
                                        </button>
                                        <button
                                            onClick={handleDownload}
                                            className="flex-1 py-3 bg-accent text-white rounded-xl text-sm font-bold flex items-center justify-center gap-2 hover:bg-blue-600 transition-all shadow-lg shadow-accent/20"
                                        >
                                            <Download className="w-4 h-4" /> 리포트 다운로드
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {/* Status Message Overlay */}
                            <AnimatePresence>
                                {statusMessage && (
                                    <motion.div
                                        initial={{ opacity: 0, y: 20 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: 20 }}
                                        className="absolute bottom-6 left-1/2 -translate-x-1/2 px-4 py-2 bg-emerald-500 text-white rounded-full text-xs font-bold shadow-xl flex items-center gap-2 z-50 whitespace-nowrap"
                                    >
                                        <ClipboardCheck className="w-3 h-3" />
                                        {statusMessage}
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </Card>
                </motion.div>
            </div>
        </AnimatePresence>
    );
};
