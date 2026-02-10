"use client";

import React, { useState, useMemo, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Search, Filter, BookOpen, Crown, LayoutGrid, List, X, MessageSquare, Play, Star, Loader2 } from 'lucide-react';
import { BestCaseCard } from '@/components/library/BestCaseCard';
import { motion, AnimatePresence } from 'framer-motion';

interface LibraryCase {
    id: string;
    title: string;
    agent_name: string;
    score: number;
    tags: string[];
    summary: string;
    script: { role: string; text: string; time: string }[];
}

export default function LibraryPage() {
    const [bestCases, setBestCases] = useState<LibraryCase[]>([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedCase, setSelectedCase] = useState<LibraryCase | null>(null);
    const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        fetch('http://localhost:8000/api/library')
            .then(res => res.json())
            .then(data => {
                setBestCases(data);
                setIsLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch library cases:", err);
                setIsLoading(false);
            });
    }, []);

    const filteredCases = useMemo(() => {
        return bestCases.filter(c =>
            c.title.includes(searchQuery) ||
            c.agent_name.includes(searchQuery) ||
            c.tags.some(t => t.includes(searchQuery))
        );
    }, [bestCases, searchQuery]);

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                <p className="text-foreground/40 font-bold animate-pulse">명예의 전당 로딩 중...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">베스트 사례 라이브러리</h1>
                    <p className="text-foreground/60 mt-1">고득점 상담 사례를 통한 교육용 가이드라인 구축</p>
                </div>
                <div className="flex gap-2">
                    <button
                        onClick={() => setViewMode('grid')}
                        className={`p-2 liquid-glass rounded-xl transition-all ${viewMode === 'grid' ? 'text-accent border-accent/20' : 'text-foreground/40 border-white/5'}`}
                    >
                        <LayoutGrid className="w-5 h-5" />
                    </button>
                    <button
                        onClick={() => setViewMode('list')}
                        className={`p-2 liquid-glass rounded-xl transition-all ${viewMode === 'list' ? 'text-accent border-accent/20' : 'text-foreground/40 border-white/5'}`}
                    >
                        <List className="w-5 h-5" />
                    </button>
                </div>
            </div>

            <Card className="bg-gradient-to-r from-accent/10 to-emerald-500/10 border-accent/20 overflow-hidden relative">
                <div className="relative z-10 flex flex-col md:flex-row items-center gap-8 py-4">
                    <div className="w-20 h-20 bg-accent rounded-2xl rotate-12 flex items-center justify-center shadow-2xl shadow-accent/40 animate-pulse">
                        <Crown className="text-white w-10 h-10 -rotate-12" />
                    </div>
                    <div>
                        <h3 className="text-xl font-bold mb-1 italic">이주의 명예의 전당</h3>
                        <p className="text-sm text-foreground/60">가장 높은 공감 점수를 기록한 박지민 상담원의 상담 건이 선정되었습니다.</p>
                    </div>
                    <button
                        onClick={() => setSelectedCase(bestCases.find(bc => bc.id === "BC-001") || null)}
                        className="md:ml-auto px-6 py-2 bg-accent text-white rounded-xl text-sm font-bold shadow-lg shadow-accent/20 hover:scale-105 active:scale-95 transition-all"
                    >
                        선정 사례 확인
                    </button>
                </div>
                <div className="absolute top-0 right-[-10%] w-64 h-64 bg-accent/20 rounded-full blur-[80px] pointer-events-none" />
            </Card>

            <div className="flex items-center gap-4">
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-foreground/40" />
                    <input
                        type="text"
                        placeholder="키워드, 태그, 상담원 검색..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-10 pr-4 py-3 liquid-glass border-white/5 rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all outline-none"
                    />
                </div>
                <div className="flex gap-2">
                    {["전체", "불만해소", "기술지원", "마케팅"].map(tag => (
                        <button
                            key={tag}
                            onClick={() => setSearchQuery(tag === "전체" ? "" : tag)}
                            className="px-4 py-3 liquid-glass border-white/5 rounded-2xl text-xs font-bold hover:bg-white/10 transition-colors whitespace-nowrap"
                        >
                            {tag}
                        </button>
                    ))}
                </div>
            </div>

            <div className={viewMode === 'grid' ? "grid grid-cols-1 md:grid-cols-3 gap-6" : "space-y-4"}>
                <AnimatePresence mode='popLayout'>
                    {filteredCases.map((item) => (
                        <motion.div
                            key={item.id}
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            layout
                            onClick={() => setSelectedCase(item)}
                        >
                            <BestCaseCard
                                id={item.id}
                                title={item.title}
                                agent={item.agent_name}
                                score={item.score}
                                tags={item.tags}
                                summary={item.summary}
                            />
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {filteredCases.length === 0 && (
                <div className="py-20 text-center">
                    <BookOpen className="w-12 h-12 text-foreground/10 mx-auto mb-4" />
                    <p className="text-foreground/40">검색어와 일치하는 사례가 없습니다.</p>
                </div>
            )}

            {/* Detail Modal */}
            <AnimatePresence>
                {selectedCase && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setSelectedCase(null)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-2xl"
                        >
                            <Card className="p-8 liquid-glass border-white/10 shadow-2xl max-h-[80vh] flex flex-col">
                                <button
                                    onClick={() => setSelectedCase(null)}
                                    className="absolute right-4 top-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>

                                <div className="space-y-6 overflow-hidden flex flex-col">
                                    <div className="flex items-center gap-4">
                                        <div className="p-3 bg-accent/20 rounded-2xl">
                                            <Star className="w-6 h-6 text-accent fill-accent" />
                                        </div>
                                        <div>
                                            <h2 className="text-xl font-bold">{selectedCase.title}</h2>
                                            <p className="text-xs text-foreground/40 mt-1">상담원: {selectedCase.agent_name} | 점수: <span className="text-accent font-bold">{selectedCase.score}점</span></p>
                                        </div>
                                    </div>

                                    <div className="flex gap-2">
                                        {selectedCase.tags.map(tag => (
                                            <span key={tag} className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-full text-foreground/60">#{tag}</span>
                                        ))}
                                    </div>

                                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-sm leading-relaxed text-foreground/80 italic">
                                        "{selectedCase.summary}"
                                    </div>

                                    <div className="flex-1 overflow-y-auto space-y-4 pr-2 scrollbar-thin">
                                        <h4 className="text-xs font-bold text-foreground/40 uppercase tracking-widest flex items-center gap-2">
                                            <MessageSquare className="w-4 h-4" /> Full Script
                                        </h4>
                                        {selectedCase.script?.map((line, idx) => (
                                            <div key={idx} className={`flex flex-col gap-1 ${line.role === 'Customer' ? 'items-end' : ''}`}>
                                                <span className="text-[10px] font-bold text-foreground/40 uppercase">{line.role} ({line.time})</span>
                                                <p className={`text-sm p-3 rounded-2xl border ${line.role === 'Customer' ? 'bg-white/5 border-white/5 rounded-tr-none' : 'bg-accent/5 border-accent/10 rounded-tl-none'}`}>
                                                    {line.text}
                                                </p>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="pt-4 flex gap-3">
                                        <button className="flex-1 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:bg-white/10 transition-all flex items-center justify-center gap-2">
                                            <Play className="w-4 h-4" /> 오디오 청취
                                        </button>
                                        <button className="flex-1 py-3 bg-accent text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-all shadow-lg shadow-accent/20">
                                            교육 자료 다운로드
                                        </button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
}
