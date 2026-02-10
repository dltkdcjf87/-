import React from 'react';
import { Card } from '@/components/ui/Card';
import { Star, MessageCircle, ArrowUpRight, Award } from 'lucide-react';

interface BestCaseProps {
    id: string;
    title: string;
    agent: string;
    score: number;
    tags: string[];
    summary: string;
}

export const BestCaseCard = ({ id, title, agent, score, tags, summary }: BestCaseProps) => {
    return (
        <Card className="hover:border-emerald-500/40 border-white/5 transition-all group h-full flex flex-col">
            <div className="flex justify-between items-start mb-4">
                <div className="p-2 bg-emerald-500/10 rounded-lg">
                    <Star className="w-5 h-5 text-emerald-500 fill-emerald-500/20" />
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500 text-white rounded-full text-xs font-bold shadow-lg shadow-emerald-500/20">
                    <Award className="w-3 h-3" /> {score}점
                </div>
            </div>

            <div className="flex-1">
                <h4 className="font-bold text-lg group-hover:text-emerald-400 transition-colors mb-1">{title}</h4>
                <p className="text-[10px] text-foreground/40 mb-3 tracking-wider uppercase font-medium">상담원: {agent} | {id}</p>

                <p className="text-sm text-foreground/60 leading-relaxed mb-4 line-clamp-2">
                    {summary}
                </p>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
                {tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-white/5 text-[10px] text-foreground/40 rounded-md border border-white/5">
                        #{tag}
                    </span>
                ))}
            </div>

            <button className="w-full py-3 bg-white/5 group-hover:bg-emerald-500/20 text-xs font-bold rounded-xl transition-all border border-white/5 group-hover:border-emerald-500/20 flex items-center justify-center gap-2">
                스크립트 상세보기 <ArrowUpRight className="w-3 h-3" />
            </button>
        </Card>
    );
};
