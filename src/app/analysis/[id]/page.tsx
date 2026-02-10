"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { SentimentTimeline } from '@/components/dashboard/SentimentTimeline';
import { XAIPanel } from '@/components/analysis/XAIRating';
import { MessageSquare, FileText, Brain, ArrowLeft, Play, Share2, Download, CheckCircle2, GraduationCap, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';

interface SessionDetail {
    id: string;
    agent: {
        name: string;
        department: string;
    };
    customer_name: string;
    date: string;
    duration: string;
    score: number;
    status: string;
    sentiment: string;
    summary: string;
    transcript: { role: string; text: string; time: string }[];
    xai_data: any[];
}

export default function AnalysisDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = React.use(params);
    const [session, setSession] = useState<SessionDetail | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isPlaying, setIsPlaying] = useState(false);
    const [toast, setToast] = useState<string | null>(null);

    useEffect(() => {
        fetch(`http://localhost:8000/api/sessions/${id}`)
            .then(res => res.json())
            .then(data => {
                setSession(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch session detail:", err);
                setIsLoading(false);
            });
    }, [id]);

    const handleAction = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };

    const handleDownload = () => {
        if (!session) return;
        const content = `상담 분석 리포트 #${session.id}\n상담원: ${session.agent.name}\n점수: ${session.score}점\n핵심 요약:\n${session.summary}`;
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `Report_${session.id}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        handleAction("리포트가 다운로드되었습니다.");
    };

    const handleShare = () => {
        const shareUrl = window.location.href;
        navigator.clipboard.writeText(shareUrl);
        handleAction("리포트 공유 링크가 복사되었습니다.");
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                <p className="text-foreground/40 font-bold animate-pulse">분석 리포트 로딩 중...</p>
            </div>
        );
    }

    if (!session) {
        return (
            <div className="py-20 text-center">
                <FileText className="w-12 h-12 text-foreground/10 mx-auto mb-4" />
                <p className="text-foreground/40">리포트를 찾을 수 없습니다.</p>
                <Link href="/analysis" className="text-accent underline mt-4 inline-block">리스트로 돌아가기</Link>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            {/* Navigation Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Link href="/analysis" className="p-2 liquid-glass rounded-xl hover:bg-white/10 transition-colors">
                        <ArrowLeft className="w-5 h-5 text-foreground/60" />
                    </Link>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight">상담 분석 리포트 <span className="text-accent ml-2">#{session.id}</span></h1>
                        <p className="text-xs text-foreground/40 mt-1">상담원: {session.agent.name} | 고객: {session.customer_name} | {session.date}</p>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={handleShare}
                        className="p-2 liquid-glass rounded-xl hover:bg-white/10 transition-colors"
                        title="공유하기"
                    >
                        <Share2 className="w-5 h-5 text-foreground/60" />
                    </button>
                    <button
                        onClick={handleDownload}
                        className="p-2 liquid-glass rounded-xl hover:bg-white/10 transition-colors"
                        title="다운로드"
                    >
                        <Download className="w-5 h-5 text-foreground/60" />
                    </button>
                    <button
                        onClick={() => handleAction("상담원이 코칭 대상자로 등록되었습니다.")}
                        className="px-4 py-2 bg-accent text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/20 flex items-center gap-2"
                    >
                        <GraduationCap className="w-4 h-4" />
                        코칭 센터 등록
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left Column - Audio Player & AI Summary */}
                <div className="md:col-span-1 space-y-6">
                    <Card className="flex flex-col items-center justify-center py-10 bg-gradient-to-br from-accent/5 to-emerald-500/5 group relative overflow-hidden">
                        {session.audio_url ? (
                            <>
                                <div className="w-20 h-20 rounded-full bg-accent/20 flex items-center justify-center mb-6 group-hover:bg-accent/30 transition-all">
                                    <audio
                                        id="audio-player"
                                        src={session.audio_url}
                                        className="hidden"
                                        onPlay={() => setIsPlaying(true)}
                                        onPause={() => setIsPlaying(false)}
                                        onEnded={() => setIsPlaying(false)}
                                    />
                                    <button
                                        onClick={() => {
                                            const audio = document.getElementById('audio-player') as HTMLAudioElement;
                                            if (audio.paused) audio.play();
                                            else audio.pause();
                                        }}
                                        className="relative z-10 transition-transform hover:scale-110 active:scale-95"
                                    >
                                        {isPlaying ? (
                                            <div className="flex gap-1 items-center justify-center">
                                                <div className="w-1.5 h-6 bg-accent rounded-full animate-[bounce_1s_infinite]" />
                                                <div className="w-1.5 h-8 bg-accent rounded-full animate-[bounce_1.2s_infinite]" />
                                                <div className="w-1.5 h-6 bg-accent rounded-full animate-[bounce_0.8s_infinite]" />
                                            </div>
                                        ) : (
                                            <Play className="w-8 h-8 text-accent fill-accent" />
                                        )}
                                    </button>
                                </div>
                                <p className="text-sm font-medium mb-1">{isPlaying ? "상담 음성 재생 중..." : "상담 녹취 파일 재생"}</p>
                                <p className="text-xs text-foreground/40 italic">total duration {session.duration}</p>
                            </>
                        ) : (
                            <div className="text-center opacity-40">
                                <Play className="w-8 h-8 mx-auto mb-4" />
                                <p className="text-sm font-medium">재생 가능한 파일이 없습니다</p>
                            </div>
                        )}
                        <div className="absolute inset-0 bg-white/5 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    </Card>

                    <Card className="border-accent/20">
                        <h3 className="font-bold flex items-center gap-2 mb-4 text-accent">
                            <Brain className="w-5 h-5" />
                            AI 핵심 요약
                        </h3>
                        <div className="space-y-3">
                            <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                <p className="text-sm leading-relaxed text-foreground/80">
                                    {session.summary}
                                </p>
                            </div>
                        </div>
                    </Card>
                </div>

                {/* Right Column - Timeline & XAI */}
                <div className="md:col-span-2 space-y-6">
                    <SentimentTimeline />

                    <div className="grid grid-cols-1 gap-4">
                        <h3 className="font-bold flex items-center gap-2 mb-2">
                            <FileText className="w-5 h-5 text-accent" />
                            AI 정밀 평가 (XAI)
                        </h3>
                        <XAIPanel initialData={session.xai_data} />
                    </div>

                    <Card className="h-[400px] flex flex-col">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                            <MessageSquare className="w-5 h-5 text-accent" />
                            상담 스크립트 (STT)
                        </h3>
                        <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
                            {session.transcript.length > 0 ? (
                                session.transcript.map((line, idx) => (
                                    <div key={idx} className={`flex flex-col gap-1 ${line.role === 'Customer' ? 'items-end' : ''}`}>
                                        <span className={`text-[10px] font-bold uppercase ${line.role === 'Customer' ? 'text-foreground/40 text-right' : 'text-accent'}`}>
                                            {line.role} ({line.time})
                                        </span>
                                        <p className={`text-sm p-3 rounded-2xl border ${line.role === 'Customer'
                                            ? 'bg-white/5 border-white/5 rounded-tr-none max-w-[80%]'
                                            : 'bg-accent/5 border-accent/10 rounded-tl-none'
                                            }`}>
                                            {line.text}
                                        </p>
                                    </div>
                                ))
                            ) : (
                                <p className="text-xs text-foreground/20 italic text-center py-20">스크립트 데이터가 없습니다.</p>
                            )}
                        </div>
                    </Card>
                </div>
            </div>

            {/* Toast Feedback */}
            <AnimatePresence>
                {toast && (
                    <motion.div
                        initial={{ opacity: 0, y: 50, x: '-50%' }}
                        animate={{ opacity: 1, y: 0, x: '-50%' }}
                        exit={{ opacity: 0, y: 20, x: '-50%' }}
                        className="fixed bottom-10 left-1/2 px-6 py-3 bg-emerald-500 text-white rounded-2xl text-sm font-bold shadow-2xl flex items-center gap-3 z-50 whitespace-nowrap"
                    >
                        <CheckCircle2 className="w-5 h-5" />
                        {toast}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}
