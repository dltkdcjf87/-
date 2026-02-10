import React from 'react';
import { Card } from '@/components/ui/Card';
import { CheckCircle2, Info, BrainCircuit } from 'lucide-react';

interface XAIRatingProps {
    category_name: string;
    score: number;
    reasoning: string;
    evidence: string | string[];
}

export const XAIRating = ({ category_name, score, reasoning, evidence }: XAIRatingProps) => {
    return (
        <Card className="hover:border-accent/40 transition-all border-white/5">
            <div className="flex justify-between items-start mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-accent/10 rounded-lg">
                        <BrainCircuit className="w-5 h-5 text-accent" />
                    </div>
                    <h4 className="font-semibold text-sm">{category_name}</h4>
                </div>
                <div className="text-xl font-black text-accent">{score}<span className="text-xs text-foreground/40 font-normal ml-0.5">/100</span></div>
            </div>

            <div className="space-y-4">
                <div>
                    <p className="text-[10px] text-foreground/40 mb-1.5 flex items-center gap-1">
                        <Info className="w-3 h-3" /> AI 판단 근거
                    </p>
                    <p className="text-xs leading-relaxed text-foreground/80 bg-white/5 p-2.5 rounded-xl border border-white/5">
                        {reasoning}
                    </p>
                </div>

                {evidence && (Array.isArray(evidence) ? evidence.length > 0 : true) && (
                    <div className="space-y-2">
                        <p className="text-[9px] text-foreground/40 uppercase tracking-wider font-bold">감지된 증거</p>
                        <div className="space-y-1.5">
                            {Array.isArray(evidence) ? (
                                evidence.map((item, idx) => (
                                    <div key={idx} className="flex items-start gap-2 text-[11px] text-foreground/60 leading-tight">
                                        <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                                        <span>{item}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="flex items-start gap-2 text-[11px] text-foreground/60 leading-tight">
                                    <CheckCircle2 className="w-3 h-3 text-emerald-500 mt-0.5 shrink-0" />
                                    <span>{evidence}</span>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </Card>
    );
};

export const XAIPanel = ({ initialData }: { initialData?: any[] }) => {
    if (!initialData || initialData.length === 0) {
        return (
            <div className="col-span-1 md:col-span-3 py-10 text-center border border-dashed border-white/10 rounded-2xl">
                <p className="text-xs text-foreground/20 italic">상세 분석 데이터가 없습니다.</p>
            </div>
        );
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 col-span-1 md:col-span-3">
            {initialData.map((item, idx) => (
                <XAIRating
                    key={idx}
                    category_name={item.category_name || item.item || "평가 항목"}
                    score={item.score || 0}
                    reasoning={item.reasoning || "판단 근거가 제공되지 않았습니다."}
                    evidence={item.evidence || []}
                />
            ))}
        </div>
    );
}
