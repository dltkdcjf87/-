"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Brain, Sparkles, Target, TrendingUp, Users, MessageSquare, ChevronRight, CheckCircle2, Send, Trash2, Loader2, Circle } from 'lucide-react';
import { ImprovedFeedback } from '@/components/coaching/ImprovedFeedback';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CoachingItem {
    id: number;
    agent: {
        id: number;
        name: string;
    };
    category: string;
    priority: string;
    tip: string;
    original_text: string;
    improved_text: string;
    reason: string;
    status: string;
}

interface Agent {
    id: number;
    name: string;
    department: string;
    status: string;
    last_active: string;
    avatar_color: string;
}

export default function CoachingPage() {
    const [coachingList, setCoachingList] = useState<CoachingItem[]>([]);
    const [agents, setAgents] = useState<Agent[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedAgent, setSelectedAgent] = useState("전체");
    const [toast, setToast] = useState<string | null>(null);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [coachingRes, agentsRes] = await Promise.all([
                    fetch('http://localhost:8000/api/coaching'),
                    fetch('http://localhost:8000/api/agents')
                ]);
                const coachingData = await coachingRes.json();
                const agentsData = await agentsRes.json();
                setCoachingList(coachingData);
                setAgents(agentsData);
            } catch (err) {
                console.error("Failed to fetch coaching data:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleAction = (msg: string) => {
        setToast(msg);
        setTimeout(() => setToast(null), 3000);
    };

    const updateStatus = async (id: number, status: string, msg: string) => {
        try {
            await fetch(`http://localhost:8000/api/coaching/${id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ status })
            });
            setCoachingList(prev => prev.filter(item => item.id !== id));
            handleAction(msg);
        } catch (err) {
            console.error("Failed to update status:", err);
        }
    };

    const filteredData = coachingList.filter(item =>
        (selectedAgent === "전체" || item.agent.name === selectedAgent) && item.status === "pending"
    );

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                <p className="text-foreground/40 font-bold animate-pulse">코칭 데이터 로딩 중...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">지능형 코칭 센터</h1>
                <p className="text-foreground/60 mt-1">상담원 맞춤형 개선 제안 및 AI 자동 가이드</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Left: Coaching Dashboard Stats & Agent List */}
                <div className="md:col-span-1 space-y-4">
                    <Card className="bg-accent/10 border-accent/20">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-accent rounded-lg">
                                <Target className="text-white w-5 h-5" />
                            </div>
                            <h3 className="font-bold">코칭 달성률</h3>
                        </div>
                        <div className="text-4xl font-black text-accent mb-2">76%</div>
                        <div className="flex items-center gap-2 text-xs text-foreground/40 font-medium">
                            <TrendingUp className="w-3 h-3 text-emerald-500" />
                            지난주 대비 <span className="text-emerald-500">+12%</span> 향상
                        </div>
                    </Card>

                    <div className="space-y-3">
                        <h4 className="text-xs font-bold text-foreground/40 uppercase tracking-widest px-2">상담원 현황 및 선택</h4>
                        <div
                            onClick={() => setSelectedAgent("전체")}
                            className={cn(
                                "flex items-center justify-between p-3 liquid-glass rounded-xl hover:bg-white/10 transition-all cursor-pointer group",
                                selectedAgent === "전체" && "border-accent/30 bg-white/5"
                            )}
                        >
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-slate-700 flex items-center justify-center text-xs font-bold ring-2 ring-white/5">
                                    ALL
                                </div>
                                <div>
                                    <span className="text-sm font-bold block">전체 보기</span>
                                    <span className="text-[10px] text-foreground/40">{coachingList.length}건 대기 중</span>
                                </div>
                            </div>
                            <ChevronRight className={cn("w-4 h-4 text-foreground/20 transition-all", selectedAgent === "전체" && "text-accent translate-x-1")} />
                        </div>

                        {agents.map((agent) => (
                            <div
                                key={agent.id}
                                onClick={() => setSelectedAgent(agent.name)}
                                className={cn(
                                    "flex items-center justify-between p-3 liquid-glass rounded-xl hover:bg-white/10 transition-all cursor-pointer group",
                                    selectedAgent === agent.name && "border-accent/30 bg-white/5"
                                )}
                            >
                                <div className="flex items-center gap-3">
                                    <div className={cn("w-10 h-10 rounded-full flex items-center justify-center text-xs font-bold ring-2 ring-white/5 relative", agent.avatar_color)}>
                                        {agent.name[0]}
                                        <div className={cn(
                                            "absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-slate-900",
                                            agent.status === 'online' ? 'bg-emerald-500' : agent.status === 'busy' ? 'bg-rose-500' : 'bg-slate-500'
                                        )} />
                                    </div>
                                    <div>
                                        <span className="text-sm font-bold block">{agent.name}</span>
                                        <span className="text-[10px] text-foreground/40">{agent.last_active}</span>
                                    </div>
                                </div>
                                <ChevronRight className={cn("w-4 h-4 text-foreground/20 transition-all", selectedAgent === agent.name && "text-accent translate-x-1")} />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Right: AI Coaching Cards */}
                <div className="md:col-span-2 space-y-6">
                    <div className="flex items-center justify-between px-2">
                        <h3 className="font-bold flex items-center gap-2">
                            <Sparkles className="w-5 h-5 text-accent" />
                            AI 자동 맞춤 제안 ({filteredData.length}건)
                        </h3>
                        <button
                            onClick={() => setSelectedAgent("전체")}
                            className="text-xs text-accent hover:underline font-bold"
                        >
                            필터 초기화
                        </button>
                    </div>

                    <div className="space-y-6">
                        <AnimatePresence mode='popLayout'>
                            {filteredData.map((item) => (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, scale: 0.95, y: 10 }}
                                    animate={{ opacity: 1, scale: 1, y: 0 }}
                                    exit={{ opacity: 0, x: 20 }}
                                    layout
                                >
                                    <Card className="space-y-6 group border-white/5 hover:border-accent/30 transition-all overflow-hidden relative">
                                        <div className="absolute top-0 left-0 w-1 h-full bg-accent opacity-0 group-hover:opacity-100 transition-opacity" />

                                        <div className="flex justify-between items-start">
                                            <div>
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className={cn(
                                                        "text-[10px] font-bold px-2 py-0.5 rounded-md uppercase",
                                                        item.priority === 'High' ? 'bg-rose-500/10 text-rose-500' : 'bg-amber-500/10 text-amber-500'
                                                    )}>
                                                        {item.priority} Priority
                                                    </span>
                                                    <span className="text-[10px] bg-white/5 text-foreground/40 px-2 py-0.5 rounded-md">{item.agent.name}</span>
                                                </div>
                                                <h4 className="font-bold text-lg group-hover:text-accent transition-colors">{item.category}</h4>
                                            </div>
                                            <div className="p-2 bg-accent/10 rounded-xl">
                                                <Brain className="w-5 h-5 text-accent" />
                                            </div>
                                        </div>

                                        <div className="p-4 bg-accent/5 rounded-2xl border border-accent/10">
                                            <p className="text-sm font-medium leading-relaxed">
                                                <span className="text-accent font-bold mr-2">Core Tip:</span>
                                                {item.tip}
                                            </p>
                                        </div>

                                        <div className="space-y-4 pt-4 border-t border-white/5">
                                            <div className="flex items-center gap-2 mb-2">
                                                <MessageSquare className="w-4 h-4 text-foreground/40" />
                                                <span className="text-xs font-bold text-foreground/40 uppercase tracking-tighter">Script Optimization Guide</span>
                                            </div>
                                            <ImprovedFeedback
                                                original={item.original_text}
                                                improved={item.improved_text}
                                                reason={item.reason}
                                            />
                                        </div>

                                        <div className="flex justify-end gap-2 pt-2">
                                            <button
                                                onClick={() => updateStatus(item.id, "ignored", "코칭 항목이 무시되었습니다.")}
                                                className="px-4 py-2 liquid-glass border-white/5 rounded-xl text-xs font-bold hover:bg-rose-500/10 hover:text-rose-500 transition-colors flex items-center gap-2"
                                            >
                                                <Trash2 className="w-3.5 h-3.5" /> 삭제
                                            </button>
                                            <button
                                                onClick={() => updateStatus(item.id, "sent", `${item.agent.name} 상담원에게 전송되었습니다.`)}
                                                className="px-6 py-2 bg-accent text-white rounded-xl text-sm font-bold hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/20 flex items-center gap-2"
                                            >
                                                <Send className="w-3.5 h-3.5" /> 전송하기
                                            </button>
                                        </div>
                                    </Card>
                                </motion.div>
                            ))}
                        </AnimatePresence>

                        {filteredData.length === 0 && (
                            <div className="py-24 text-center liquid-glass rounded-3xl border-dashed border-white/10 flex flex-col items-center">
                                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-4">
                                    <CheckCircle2 className="w-8 h-8 text-foreground/10" />
                                </div>
                                <p className="text-sm font-bold text-foreground/40">대기 중인 최적화 코칭 항목이 없습니다.</p>
                                <p className="text-[10px] text-foreground/20 mt-1 uppercase tracking-widest">All caught up!</p>
                            </div>
                        )}
                    </div>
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
