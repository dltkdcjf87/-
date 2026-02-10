"use client";

import React from 'react';
import { Card } from '@/components/ui/Card';
import { X, Sparkles, User, Brain, ArrowRight, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface CoachingItem {
    id: number;
    agent_id: number;
    category: string;
    title: string;
    content: string;
    status: string;
    date: string;
    agent: {
        name: string;
        department: string;
    };
}

interface CoachingModalProps {
    isOpen: boolean;
    onClose: () => void;
    items: CoachingItem[];
}

export const CoachingModal = ({ isOpen, onClose, items }: CoachingModalProps) => {
    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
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
                        className="relative w-full max-w-2xl max-h-[80vh] flex flex-col"
                    >
                        <Card className="p-0 liquid-glass border-accent/30 shadow-2xl overflow-hidden flex flex-col h-full">
                            <div className="p-6 border-b border-white/5 bg-accent/5 flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
                                        <Brain className="w-6 h-6 text-accent" />
                                    </div>
                                    <div>
                                        <h2 className="text-xl font-bold flex items-center gap-2">
                                            AI 추천 맞춤형 코칭 가이드
                                        </h2>
                                        <p className="text-xs text-foreground/40 font-medium uppercase tracking-wider">
                                            총 {items.length}건의 개선 권장 사항
                                        </p>
                                    </div>
                                </div>
                                <button
                                    onClick={onClose}
                                    className="p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="flex-1 overflow-y-auto p-6 space-y-4 custom-scrollbar">
                                {items.length > 0 ? (
                                    items.map((item) => (
                                        <motion.div
                                            key={item.id}
                                            initial={{ x: -10, opacity: 0 }}
                                            animate={{ x: 0, opacity: 1 }}
                                            className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-accent/30 transition-all group"
                                        >
                                            <div className="flex justify-between items-start mb-3">
                                                <div className="flex items-center gap-2">
                                                    <span className="px-2 py-0.5 rounded-md bg-accent/20 text-accent text-[10px] font-bold">
                                                        {item.category}
                                                    </span>
                                                    <h4 className="text-sm font-bold group-hover:text-accent transition-colors">
                                                        {item.title}
                                                    </h4>
                                                </div>
                                                <span className="text-[10px] text-foreground/30 font-mono italic">
                                                    {item.date}
                                                </span>
                                            </div>
                                            <p className="text-xs text-foreground/60 leading-relaxed mb-4">
                                                {item.content}
                                            </p>
                                            <div className="flex items-center justify-between pt-3 border-t border-white/5">
                                                <div className="flex items-center gap-2">
                                                    <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center overflow-hidden">
                                                        <User className="w-3 h-3 text-foreground/40" />
                                                    </div>
                                                    <span className="text-[10px] font-medium text-foreground/40">
                                                        {item.agent?.name} ({item.agent?.department})
                                                    </span>
                                                </div>
                                                <button className="flex items-center gap-1 text-[10px] font-bold text-accent hover:underline">
                                                    트레이닝 시작 <ArrowRight className="w-3 h-3" />
                                                </button>
                                            </div>
                                        </motion.div>
                                    ))
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-20 text-foreground/20">
                                        <CheckCircle2 className="w-12 h-12 mb-4 opacity-10" />
                                        <p className="text-sm font-medium">현재 모든 상담원이 가이드라인을 잘 준수하고 있습니다.</p>
                                    </div>
                                )}
                            </div>

                            <div className="p-4 bg-white/5 border-t border-white/5 text-center">
                                <p className="text-[10px] text-foreground/30">
                                    * 위 내용은 실시간 상담 품질 평가 지표를 분석하여 생성되었습니다.
                                </p>
                            </div>
                        </Card>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
