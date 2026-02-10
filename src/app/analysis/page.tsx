"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Search, Filter, Play, FileText, ChevronRight, GraduationCap, CheckCircle2, Loader2, Upload, Trash2 } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { FileUploadModal } from '@/components/analysis/FileUploadModal';

interface Session {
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
}

export default function AnalysisListPage() {
    const [sessions, setSessions] = useState<Session[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterStatus, setFilterStatus] = useState<string>("전체");
    const [toast, setToast] = useState<string | null>(null);
    const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);

    const fetchSessions = () => {
        setIsLoading(true);
        fetch('http://localhost:8000/api/sessions')
            .then(res => res.json())
            .then(data => {
                setSessions(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch sessions:", err);
                setIsLoading(false);
            });
    };

    useEffect(() => {
        fetchSessions();
    }, []);

    const handleDelete = async (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();

        if (confirm(`정말로 ${id} 상담 내역을 삭제하시겠습니까?`)) {
            try {
                const response = await fetch(`http://localhost:8000/api/sessions/${id}`, {
                    method: 'DELETE',
                });

                if (response.ok) {
                    setToast(`${id} 상담 내역이 삭제되었습니다.`);
                    setSessions(prev => prev.filter(s => s.id !== id));
                    setTimeout(() => setToast(null), 3000);
                } else {
                    alert("삭제 실패");
                }
            } catch (err) {
                console.error("Delete error:", err);
                alert("삭제 처리 중 오류가 발생했습니다.");
            }
        }
    };

    const filteredSessions = useMemo(() => {
        return sessions.filter(session => {
            const matchesSearch =
                session.agent.name.includes(searchQuery) ||
                session.customer_name.includes(searchQuery) ||
                session.id.includes(searchQuery);
            const matchesFilter = filterStatus === "전체" || session.status === filterStatus;
            return matchesSearch && matchesFilter;
        });
    }, [sessions, searchQuery, filterStatus]);

    const handleCoachingRegistration = (id: string, e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        setToast(`${id} 상담이 코칭 센터 교육 자료로 등록되었습니다.`);
        setTimeout(() => setToast(null), 3000);
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                <p className="text-foreground/40 font-bold animate-pulse">상담 내역 로딩 중...</p>
            </div>
        );
    }

    return (
        <div className="space-y-6 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">상담 분석 리스트</h1>
                    <p className="text-foreground/60 mt-1">전체 상담 데이터 및 AI 자동 평가 결과 {filteredSessions.length}건</p>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => setIsUploadModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-xl text-sm font-bold shadow-lg shadow-accent/20 hover:scale-105 active:scale-95 transition-all mr-2"
                    >
                        <Upload className="w-4 h-4" />
                        신규 업로드
                    </button>
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                        <input
                            type="text"
                            placeholder="단건 번호, 상담원, 고객명 검색..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10 pr-4 py-2 liquid-glass border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 w-64 transition-all outline-none"
                        />
                    </div>
                    <div className="relative">
                        <select
                            value={filterStatus}
                            onChange={(e) => setFilterStatus(e.target.value)}
                            className="pl-4 pr-10 py-2 liquid-glass border-white/5 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 bg-transparent text-foreground/60 appearance-none cursor-pointer outline-none"
                        >
                            <option value="전체">전체 보기</option>
                            <option value="평가 완료">평가 완료</option>
                            <option value="이슈 감지">이슈 감지</option>
                            <option value="심층 분석 필요">심층 분석 필요</option>
                        </select>
                        <Filter className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40 pointer-events-none" />
                    </div>
                </div>
            </div>

            <FileUploadModal
                isOpen={isUploadModalOpen}
                onClose={() => setIsUploadModalOpen(false)}
                onUploadSuccess={(id) => {
                    setToast(`${id} 분석이 완료되어 리스트에 추가되었습니다.`);
                    fetchSessions();
                    setTimeout(() => setToast(null), 4000);
                }}
            />

            <div className="grid grid-cols-1 gap-4">
                <AnimatePresence mode='popLayout'>
                    {filteredSessions.map((session) => (
                        <motion.div
                            key={session.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                        >
                            <Link href={`/analysis/${session.id}`}>
                                <Card className="hover:border-accent/40 transition-all border-white/5 py-4 group cursor-pointer relative overflow-hidden">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-6">
                                            <div className="w-12 h-12 rounded-full bg-accent/10 flex items-center justify-center group-hover:bg-accent/20 transition-colors">
                                                <Play className="w-5 h-5 text-accent fill-accent" />
                                            </div>
                                            <div>
                                                <h3 className="font-bold flex items-center gap-2">
                                                    {session.id}
                                                    <span className={`text-[10px] px-2 py-0.5 rounded-full ${session.status === '이슈 감지' ? 'bg-rose-500/20 text-rose-500' :
                                                        session.status === '심층 분석 필요' ? 'bg-amber-500/20 text-amber-500' :
                                                            'bg-emerald-500/20 text-emerald-500'
                                                        }`}>
                                                        {session.status}
                                                    </span>
                                                </h3>
                                                <div className="flex items-center gap-3 text-xs text-foreground/40 mt-1">
                                                    <span>상담원: {session.agent.name}</span>
                                                    <span>|</span>
                                                    <span>고객: {session.customer_name}</span>
                                                    <span>|</span>
                                                    <span>{session.date}</span>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-8">
                                            <div className="text-center hidden lg:block">
                                                <p className="text-[10px] text-foreground/40 uppercase tracking-tighter">소요 시간</p>
                                                <p className="text-sm font-medium mt-0.5">{session.duration}</p>
                                            </div>
                                            <div className="text-center hidden lg:block">
                                                <p className="text-[10px] text-foreground/40 uppercase tracking-tighter">감정 지수</p>
                                                <p className={`text-sm font-medium mt-0.5 ${session.sentiment === '긍정적' ? 'text-emerald-500' :
                                                    session.sentiment === '부정적' ? 'text-rose-500' : 'text-amber-500'
                                                    }`}>{session.sentiment}</p>
                                            </div>
                                            <div className="text-center">
                                                <p className="text-[10px] text-foreground/40 uppercase tracking-tighter">AI 점수</p>
                                                <p className="text-lg font-bold text-accent mt-0.5">{session.score}</p>
                                            </div>
                                            <div className="flex items-center gap-2 pr-2">
                                                <button
                                                    onClick={(e) => handleCoachingRegistration(session.id, e)}
                                                    className="p-2 liquid-glass rounded-xl text-foreground/40 hover:text-accent hover:border-accent/30 transition-all flex items-center justify-center"
                                                    title="코칭 센터 등록"
                                                >
                                                    <GraduationCap className="w-5 h-5" />
                                                </button>
                                                <button
                                                    onClick={(e) => handleDelete(session.id, e)}
                                                    className="p-2 liquid-glass rounded-xl text-foreground/40 hover:text-rose-500 hover:border-rose-500/30 transition-all flex items-center justify-center"
                                                    title="상담 내역 삭제"
                                                >
                                                    <Trash2 className="w-5 h-5" />
                                                </button>
                                                <ChevronRight className="w-5 h-5 text-foreground/20 group-hover:text-accent transition-colors translate-x-0 group-hover:translate-x-1" />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent -translate-x-full group-hover:animate-shimmer pointer-events-none" />
                                </Card>
                            </Link>
                        </motion.div>
                    ))}
                </AnimatePresence>

                {filteredSessions.length === 0 && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="py-20 text-center"
                    >
                        <FileText className="w-12 h-12 text-foreground/10 mx-auto mb-4" />
                        <p className="text-foreground/40">검색 결과와 일치하는 상담 내역이 없습니다.</p>
                    </motion.div>
                )}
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
