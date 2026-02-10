"use client";

import React from 'react';
import { Card } from '@/components/ui/Card';
import { Info } from 'lucide-react';

interface WeightItem {
    id: string;
    name: string;
    weight: number;
    color: string;
}

interface WeightsSettingProps {
    weights: WeightItem[];
    onWeightChange: (id: string, value: number) => void;
    onReset: () => void;
}

export const WeightsSetting = ({ weights, onWeightChange, onReset }: WeightsSettingProps) => {
    const totalWeight = weights.reduce((acc, curr) => acc + curr.weight, 0);

    return (
        <Card className="space-y-6">
            <div className="flex justify-between items-center">
                <h3 className="font-bold">평가 항목 가중치 설정</h3>
                <button
                    onClick={onReset}
                    className="text-[10px] font-bold text-accent px-2 py-1 bg-accent/10 rounded-md hover:bg-accent/20 transition-colors"
                >
                    기본값 복원
                </button>
            </div>

            <div className="space-y-6">
                {weights.map((item) => (
                    <div key={item.id} className="space-y-2">
                        <div className="flex justify-between items-center">
                            <label className="text-sm font-medium flex items-center gap-1.5">
                                {item.name}
                                <Info className="w-3 h-3 text-foreground/20" />
                            </label>
                            <span className={`text-sm font-bold ${totalWeight > 100 ? 'text-rose-500' : 'text-foreground/60'}`}>
                                {item.weight}%
                            </span>
                        </div>
                        <div className="relative h-2 bg-white/5 rounded-full overflow-hidden">
                            <div
                                className={`absolute h-full ${item.color} rounded-full transition-all duration-300`}
                                style={{ width: `${item.weight}%` }}
                            />
                            <input
                                type="range"
                                min="0"
                                max="100"
                                value={item.weight}
                                onChange={(e) => onWeightChange(item.id, parseInt(e.target.value))}
                                className="absolute inset-x-0 inset-y-0 w-full opacity-0 cursor-pointer"
                            />
                        </div>
                    </div>
                ))}
            </div>

            <div className={`p-4 rounded-2xl border transition-all ${totalWeight === 100 ? 'bg-accent/5 border-accent/10' : 'bg-rose-500/5 border-rose-500/10'}`}>
                <div className="flex justify-between mb-2">
                    <span className={`text-xs font-bold uppercase ${totalWeight === 100 ? 'text-accent' : 'text-rose-500'}`}>
                        총합 가중치 {totalWeight > 100 ? '(초과)' : totalWeight < 100 ? '(미달)' : '(정상)'}
                    </span>
                    <span className={`text-xs font-bold ${totalWeight === 100 ? 'text-accent' : 'text-rose-500'}`}>
                        {totalWeight}% / 100%
                    </span>
                </div>
                <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                    <div
                        className={`h-full transition-all duration-500 ${totalWeight === 100 ? 'bg-accent' : 'bg-rose-500'}`}
                        style={{ width: `${Math.min(totalWeight, 100)}%` }}
                    />
                </div>
                {totalWeight !== 100 && (
                    <p className="text-[10px] text-rose-500/60 mt-2">※ 가중치의 총합이 100%가 되어야 저장이 가능합니다.</p>
                )}
            </div>
        </Card>
    );
};
