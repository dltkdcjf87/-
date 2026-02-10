import React from 'react';
import { Card } from '@/components/ui/Card';
import { TrendingUp } from 'lucide-react';

const keywords = [
    { text: '교환 문의', score: 95, color: 'text-blue-400' },
    { text: '배송 지연', score: 82, color: 'text-rose-400' },
    { text: '회원 가입', score: 75, color: 'text-emerald-400' },
    { text: '결제 오류', score: 68, color: 'text-amber-400' },
    { text: '포인트 사용', score: 45, color: 'text-purple-400' },
    { text: '재입고 일정', score: 38, color: 'text-indigo-400' },
    { text: '품절 보상', score: 32, color: 'text-cyan-400' },
];

export const KeywordCloud = () => {
    return (
        <Card className="col-span-1 h-full">
            <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-accent" />
                <h3 className="font-bold">키워드 트렌드</h3>
            </div>
            <div className="flex flex-wrap gap-2">
                {keywords.map((kw, index) => (
                    <div
                        key={index}
                        onClick={() => alert(`'${kw.text}' 키워드가 포함된 상담 내역을 필터링합니다. (데모)`)}
                        className={`px-3 py-1.5 rounded-full bg-white/5 border border-white/5 hover:border-accent/40 hover:bg-accent/5 transition-all cursor-pointer hover:scale-110 active:scale-95`}
                        style={{
                            fontSize: `${Math.max(0.75, kw.score / 60)}rem`,
                            opacity: Math.max(0.4, kw.score / 100)
                        }}
                    >
                        <span className={kw.color}>{kw.text}</span>
                    </div>
                ))}
            </div>
        </Card>
    );
};
