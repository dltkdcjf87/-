"use client";

import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/Card';
import { AlertCircle, ShieldAlert, Zap, X, MessageCircle, Clock, User, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const AlertPanel = () => {
    const [alerts, setAlerts] = useState<any[]>([]);
    const [selectedAlert, setSelectedAlert] = useState<any | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const fetchAlerts = async () => {
            try {
                const res = await fetch('http://localhost:8000/api/alerts');
                const data = await res.json();
                setAlerts(data);
            } catch (err) {
                console.error("Failed to fetch alerts:", err);
            } finally {
                setIsLoading(false);
            }
        };

        fetchAlerts();
        // 실시간성을 위해 30초마다 폴링 (실제 운영 환경에서는 WebSocket 권장)
        const interval = setInterval(fetchAlerts, 30000);
        return () => clearInterval(interval);
    }, []);

    if (isLoading) {
        return (
            <Card className="col-span-1 md:col-span-2 flex flex-col items-center justify-center h-full bg-rose-500/5 border-rose-500/20 py-10">
                <Loader2 className="w-6 h-6 text-rose-500 animate-spin mb-2" />
                <p className="text-[10px] text-rose-500/60 font-bold uppercase tracking-wider">알림 동기화 중...</p>
            </Card>
        );
    }

    return (
        <>
            <Card id="alert-panel" className="col-span-1 md:col-span-2 overflow-hidden flex flex-col h-full bg-rose-500/5 border-rose-500/20 scroll-mt-20">
                <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold flex items-center gap-2 text-rose-500">
                        <ShieldAlert className="w-5 h-5" />
                        실시간 이상 징후 알림
                    </h3>
                    <span className="text-xs bg-rose-500/20 text-rose-500 px-2 py-1 rounded-full animate-pulse">Live</span>
                </div>
                <div className="space-y-3 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {alerts.length > 0 ? (
                        alerts.map((alert) => (
                            <div
                                key={alert.id}
                                onClick={() => setSelectedAlert(alert)}
                                className="p-3 bg-white/5 rounded-xl border border-white/5 hover:bg-white/10 transition-colors cursor-pointer group"
                            >
                                <div className="flex justify-between items-start mb-1">
                                    <span className="font-semibold text-sm group-hover:text-rose-400 transition-colors">{alert.title}</span>
                                    <span className="text-[10px] text-foreground/40">{alert.time}</span>
                                </div>
                                <p className="text-xs text-foreground/60 leading-relaxed mb-2 line-clamp-2">{alert.content}</p>
                                <div className="flex items-center gap-2">
                                    <div className="w-4 h-4 bg-accent/20 rounded-full flex items-center justify-center">
                                        <Zap className="w-2 h-2 text-accent" />
                                    </div>
                                    <span className="text-[10px] text-accent font-medium">{alert.agent?.name || 'Unknown Agent'}</span>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="flex flex-col items-center justify-center h-full py-10 text-foreground/20">
                            <ShieldAlert className="w-8 h-8 mb-2 opacity-20" />
                            <p className="text-xs font-medium">현재 감지된 이상 징후가 없습니다.</p>
                        </div>
                    )}
                </div>
            </Card>

            <AnimatePresence>
                {selectedAlert && (
                    <div className="fixed inset-0 z-[110] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                            onClick={() => setSelectedAlert(null)}
                        />
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0, y: 20 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.9, opacity: 0, y: 20 }}
                            className="relative w-full max-w-lg"
                        >
                            <Card className="p-8 liquid-glass border-rose-500/30 shadow-2xl overflow-hidden">
                                <button
                                    onClick={() => setSelectedAlert(null)}
                                    className="absolute right-4 top-4 p-2 hover:bg-white/10 rounded-full transition-colors"
                                >
                                    <X className="w-5 h-5" />
                                </button>

                                <div className="mb-6">
                                    <h2 className="text-xl font-bold text-rose-500 flex items-center gap-2 mb-1">
                                        <AlertCircle className="w-6 h-6" />
                                        {selectedAlert.title}
                                    </h2>
                                    <p className="text-xs text-foreground/40 tracking-wider">이벤트 ID: EVT-{selectedAlert.id} | {selectedAlert.time}</p>
                                </div>

                                <div className="space-y-6">
                                    <div className="grid grid-cols-3 gap-4">
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                            <p className="text-[10px] text-foreground/40 uppercase mb-1 flex items-center gap-1"><User className="w-3 h-3" /> 담당자</p>
                                            <p className="text-sm font-bold">{selectedAlert.agent?.name}</p>
                                        </div>
                                        <div className="p-3 bg-white/5 rounded-xl border border-white/5">
                                            <p className="text-[10px] text-foreground/40 uppercase mb-1 flex items-center gap-1"><Clock className="w-3 h-3" /> 부서</p>
                                            <p className="text-sm font-bold">{selectedAlert.agent?.department}</p>
                                        </div>
                                        <div className="p-3 bg-rose-500/10 rounded-xl border border-rose-500/20">
                                            <p className="text-[10px] text-rose-500/60 uppercase mb-1 font-bold">심각도</p>
                                            <p className="text-sm font-bold text-rose-500">{selectedAlert.severity}</p>
                                        </div>
                                    </div>

                                    <div>
                                        <h4 className="text-xs font-bold text-foreground/40 uppercase mb-3 flex items-center gap-1">
                                            <MessageCircle className="w-3 h-3" /> 문제 구간 트랜스크립트
                                        </h4>
                                        <div className="space-y-3 p-4 bg-black/20 rounded-2xl border border-white/5">
                                            {selectedAlert.transcript && selectedAlert.transcript.length > 0 ? (
                                                selectedAlert.transcript.map((t: any, i: number) => (
                                                    <div key={i} className="flex flex-col gap-1">
                                                        <span className={`text-[10px] font-bold uppercase ${t.role === '상담원' ? 'text-accent' : 'text-foreground/40'}`}>
                                                            {t.role}
                                                        </span>
                                                        <p className="text-sm leading-relaxed">{t.text}</p>
                                                    </div>
                                                ))
                                            ) : (
                                                <p className="text-xs text-foreground/20 italic">트랜스크립트 데이터가 없습니다.</p>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-3">
                                        <button className="flex-1 py-3 bg-rose-500/20 hover:bg-rose-500/30 text-rose-500 rounded-xl text-sm font-bold transition-all border border-rose-500/20">
                                            긴급 사후 조치
                                        </button>
                                        <button className="flex-1 py-3 bg-accent text-white rounded-xl text-sm font-bold transition-all shadow-lg shadow-accent/20">
                                            코칭 센터 등록
                                        </button>
                                    </div>
                                </div>
                            </Card>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};
