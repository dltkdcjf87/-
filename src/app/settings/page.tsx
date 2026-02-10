"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { Settings as SettingsIcon, ShieldX, Bell, BrainCircuit, Save, Trash2, Plus, CheckCircle2, X, Calendar, History, Zap, Loader2 } from 'lucide-react';
import { WeightsSetting } from '@/components/settings/WeightsSetting';
import { motion, AnimatePresence } from 'framer-motion';

const defaultWeights = [
    { id: 'empathy', name: '공감 및 경청', weight: 40, color: 'bg-emerald-500' },
    { id: 'professionalism', name: '전문성 및 정확성', weight: 30, color: 'bg-blue-500' },
    { id: 'clarity', name: '전달력 및 발음', weight: 15, color: 'bg-purple-500' },
    { id: 'compliance', name: '정책 준수 여부', weight: 15, color: 'bg-amber-500' },
];

export default function SettingsPage() {
    const [prohibitedWords, setProhibitedWords] = useState<string[]>([]);
    const [weights, setWeights] = useState(defaultWeights);
    const [toggles, setToggles] = useState({
        autoCoaching: true,
        realtimeAlert: true,
        weeklyReport: false
    });

    const [newWord, setNewWord] = useState("");
    const [showInput, setShowInput] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [toast, setToast] = useState<string | null>(null);
    const [modelModal, setModelModal] = useState<{ isOpen: boolean; type: 'schedule' | 'history' }>({
        isOpen: false,
        type: 'schedule'
    });

    useEffect(() => {
        const fetchSettings = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/settings');
                const data = await res.json();

                data.forEach((setting: any) => {
                    if (setting.key === 'prohibited_words') setProhibitedWords(setting.value);
                    if (setting.key === 'toggles') setToggles(setting.value);
                    if (setting.key === 'weights') setWeights(setting.value);
                });
            } catch (err) {
                console.error("Failed to fetch settings:", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchSettings();
    }, []);

    const handleSave = async () => {
        const totalWeight = weights.reduce((acc, curr) => acc + curr.weight, 0);
        if (totalWeight !== 100) {
            setToast("가중치의 총합이 100%가 되어야 저장이 가능합니다.");
            setTimeout(() => setToast(null), 3000);
            return;
        }

        try {
            await Promise.all([
                fetch('http://localhost:8000/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: 'prohibited_words', value: prohibitedWords })
                }),
                fetch('http://localhost:8000/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: 'toggles', value: toggles })
                }),
                fetch('http://localhost:8000/api/settings', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ key: 'weights', value: weights })
                })
            ]);
            setToast("모든 설정이 성공적으로 저장되었습니다.");
        } catch (err) {
            console.error("Failed to save settings:", err);
            setToast("설정 저장에 실패했습니다.");
        }
        setTimeout(() => setToast(null), 3000);
    };

    const addWord = () => {
        if (newWord.trim() && !prohibitedWords.includes(newWord.trim())) {
            setProhibitedWords([...prohibitedWords, newWord.trim()]);
            setNewWord("");
            setShowInput(false);
        }
    };

    const removeWord = (word: string) => {
        setProhibitedWords(prohibitedWords.filter(w => w !== word));
    };

    const toggleSwitch = (key: keyof typeof toggles) => {
        setToggles(prev => ({ ...prev, [key]: !prev[key] }));
    };

    const handleWeightChange = (id: string, value: number) => {
        setWeights(weights.map(item => item.id === id ? { ...item, weight: value } : item));
    };

    if (isLoading) {
        return (
            <div className="flex flex-col items-center justify-center py-40 gap-4">
                <Loader2 className="w-10 h-10 text-accent animate-spin" />
                <p className="text-foreground/40 font-bold animate-pulse">설정 로딩 중...</p>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in duration-700">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">설정</h1>
                    <p className="text-foreground/60 mt-1">AI 평가 기준 및 알림 임계값 제어</p>
                </div>
                <button
                    onClick={handleSave}
                    className="px-6 py-2 bg-accent text-white rounded-xl font-bold hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/20 flex items-center gap-2"
                >
                    <Save className="w-4 h-4" /> 설정 저장
                </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Left Column */}
                <div className="space-y-8">
                    <WeightsSetting
                        weights={weights}
                        onWeightChange={handleWeightChange}
                        onReset={() => setWeights(defaultWeights)}
                    />

                    <Card className="space-y-4">
                        <h3 className="font-bold flex items-center gap-2">
                            <ShieldX className="w-5 h-5 text-rose-500" />
                            금칙어 및 필터링 관리
                        </h3>
                        <p className="text-xs text-foreground/40 italic">상담 중 감지 시 슈퍼바이저에게 즉시 알림이 발송되는 키워드입니다.</p>

                        <div className="flex flex-wrap gap-2 pt-2">
                            <AnimatePresence mode='popLayout'>
                                {prohibitedWords.map((word) => (
                                    <motion.div
                                        key={word}
                                        initial={{ opacity: 0, scale: 0.8 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.8 }}
                                        layout
                                        className="px-3 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 rounded-lg text-xs font-medium flex items-center gap-2"
                                    >
                                        {word}
                                        <button
                                            onClick={() => removeWord(word)}
                                            className="hover:text-rose-700 transition-colors"
                                        >
                                            <Trash2 className="w-3 h-3" />
                                        </button>
                                    </motion.div>
                                ))}
                            </AnimatePresence>

                            {showInput ? (
                                <motion.div
                                    initial={{ width: 0, opacity: 0 }}
                                    animate={{ width: 'auto', opacity: 1 }}
                                    className="flex items-center gap-2"
                                >
                                    <input
                                        autoFocus
                                        type="text"
                                        value={newWord}
                                        onChange={(e) => setNewWord(e.target.value)}
                                        onKeyDown={(e) => e.key === 'Enter' && addWord()}
                                        onBlur={() => !newWord && setShowInput(false)}
                                        placeholder="단어 입력..."
                                        className="px-3 py-1 bg-white/5 border border-white/20 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-accent"
                                    />
                                    <button onClick={addWord} className="text-accent text-xs font-bold">추가</button>
                                </motion.div>
                            ) : (
                                <button
                                    onClick={() => setShowInput(true)}
                                    className="px-3 py-1 bg-white/5 border border-dashed border-white/20 text-foreground/40 rounded-lg text-xs font-medium flex items-center gap-2 hover:bg-white/10 transition-colors"
                                >
                                    <Plus className="w-3 h-3" /> 추가
                                </button>
                            )}
                        </div>
                    </Card>
                </div>

                {/* Right Column */}
                <div className="space-y-8">
                    <Card className="space-y-6">
                        <h3 className="font-bold flex items-center gap-2">
                            <Bell className="w-5 h-5 text-amber-400" />
                            알림 및 자동화 설정
                        </h3>

                        <div className="space-y-4">
                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <div>
                                    <p className="text-sm font-medium">자동 코칭 전송</p>
                                    <p className="text-[10px] text-foreground/40">AI 평가 점수가 60점 미만일 때 상담원에게 즉시 전송</p>
                                </div>
                                <div
                                    onClick={() => toggleSwitch('autoCoaching')}
                                    className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors duration-300 ${toggles.autoCoaching ? 'bg-accent' : 'bg-slate-700'}`}
                                >
                                    <motion.div
                                        animate={{ x: toggles.autoCoaching ? 18 : 4 }}
                                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <div>
                                    <p className="text-sm font-medium">실시간 개입 알림</p>
                                    <p className="text-[10px] text-foreground/40">부정 감지 지수가 80%를 넘을 때 슈퍼바이저 푸시 알림</p>
                                </div>
                                <div
                                    onClick={() => toggleSwitch('realtimeAlert')}
                                    className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors duration-300 ${toggles.realtimeAlert ? 'bg-accent' : 'bg-slate-700'}`}
                                >
                                    <motion.div
                                        animate={{ x: toggles.realtimeAlert ? 18 : 4 }}
                                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                                    />
                                </div>
                            </div>

                            <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
                                <div>
                                    <p className="text-sm font-medium">주간 리포트 자동 생성</p>
                                    <p className="text-[10px] text-foreground/40">매주 월요일 오전 9시 부서별 품질 리포트 메일링</p>
                                </div>
                                <div
                                    onClick={() => toggleSwitch('weeklyReport')}
                                    className={`w-10 h-6 rounded-full relative cursor-pointer transition-colors duration-300 ${toggles.weeklyReport ? 'bg-accent' : 'bg-slate-700'}`}
                                >
                                    <motion.div
                                        animate={{ x: toggles.weeklyReport ? 18 : 4 }}
                                        className="absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    </Card>

                    <Card className="bg-gradient-to-br from-purple-500/10 to-accent/10 border-purple-500/20">
                        <h3 className="font-bold flex items-center gap-2 mb-4">
                            <BrainCircuit className="w-5 h-5 text-purple-400" />
                            AI 모델 고도화
                        </h3>
                        <p className="text-xs text-foreground/60 leading-relaxed">
                            현재 사용 중인 분석 엔진: <strong>AI QA Connect Engine v2.4 (Open-XAI)</strong>
                        </p>
                        <div className="mt-6 flex flex-col gap-2">
                            <button
                                onClick={() => setModelModal({ isOpen: true, type: 'schedule' })}
                                className="w-full py-3 bg-purple-500/20 text-purple-400 text-xs font-bold rounded-xl hover:bg-purple-500/30 transition-all border border-purple-500/20"
                            >
                                모델 재학습 일정 확인
                            </button>
                            <button
                                onClick={() => setModelModal({ isOpen: true, type: 'history' })}
                                className="w-full py-3 bg-white/5 text-foreground/40 text-xs font-bold rounded-xl hover:bg-white/10 transition-all border border-white/10"
                            >
                                업데이트 히스토리 보기
                            </button>
                        </div>
                    </Card>
                </div>
            </div>

            {/* AI Model Modal */}
            <AnimatePresence>
                {modelModal.isOpen && (
                    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setModelModal({ ...modelModal, isOpen: false })}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-md"
                        >
                            <Card className="p-8 liquid-glass border-white/10 shadow-2xl">
                                <button
                                    onClick={() => setModelModal({ ...modelModal, isOpen: false })}
                                    className="absolute right-4 top-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>

                                <div className="flex flex-col items-center">
                                    <div className="w-16 h-16 bg-purple-500/20 rounded-2xl flex items-center justify-center mb-6">
                                        {modelModal.type === 'schedule' ? (
                                            <Calendar className="w-8 h-8 text-purple-500" />
                                        ) : (
                                            <History className="w-8 h-8 text-purple-500" />
                                        )}
                                    </div>

                                    <h2 className="text-xl font-bold mb-6">
                                        {modelModal.type === 'schedule' ? "모델 재학습 일정" : "업데이트 히스토리"}
                                    </h2>

                                    <div className="w-full space-y-4">
                                        {modelModal.type === 'schedule' ? (
                                            <div className="space-y-4">
                                                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex justify-between items-center">
                                                    <span className="text-xs text-foreground/40 font-bold uppercase">마지막 학습일</span>
                                                    <span className="text-sm font-bold">2026.01.15</span>
                                                </div>
                                                <div className="p-4 bg-accent/10 rounded-2xl border border-accent/20 flex justify-between items-center">
                                                    <span className="text-xs text-accent font-bold uppercase">차기 학습 예정일</span>
                                                    <span className="text-sm font-bold text-accent">2026.02.15</span>
                                                </div>
                                                <div className="flex items-center gap-2 p-3 bg-emerald-500/5 rounded-xl text-[10px] text-emerald-500/60 leading-relaxed border border-emerald-500/10">
                                                    <Zap className="w-4 h-4 flex-shrink-0" />
                                                    모델 재학습은 매달 15일 새벽 2시에 자동으로 진행되며, 최근 한 달간의 상담 피드백 데이터를 학습합니다.
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="space-y-4">
                                                <div className="relative pl-6 border-l border-white/10 space-y-6">
                                                    <div className="relative">
                                                        <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-purple-500 shadow-[0_0_10px_rgba(168,85,247,0.5)]" />
                                                        <p className="text-[10px] font-bold text-purple-500 mb-1">v2.4 (2026.02.01)</p>
                                                        <p className="text-xs text-foreground/80 leading-relaxed font-medium">XAI 시각적 근거 생성 정확도가 15% 향상되었습니다.</p>
                                                    </div>
                                                    <div className="relative">
                                                        <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-white/10" />
                                                        <p className="text-[10px] font-bold text-white/20 mb-1">v2.3 (2026.01.10)</p>
                                                        <p className="text-xs text-foreground/40 leading-relaxed">한국어 자연어 이해 모델 성능 최적화 및 속도 개선.</p>
                                                    </div>
                                                    <div className="relative">
                                                        <div className="absolute -left-[27px] top-1 w-3 h-3 rounded-full bg-white/10" />
                                                        <p className="text-[10px] font-bold text-white/20 mb-1">v2.2 (2025.12.20)</p>
                                                        <p className="text-xs text-foreground/40 leading-relaxed">감정 감지 엔진 v2 적용 (8개 분류 세분화).</p>
                                                    </div>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <button
                                        onClick={() => setModelModal({ ...modelModal, isOpen: false })}
                                        className="w-full mt-8 py-3 bg-white/5 border border-white/10 rounded-xl text-sm font-bold hover:bg-white/10 transition-all"
                                    >
                                        닫기
                                    </button>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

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
