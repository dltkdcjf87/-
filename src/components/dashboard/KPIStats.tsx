import React from 'react';
import { Card } from '@/components/ui/Card';
import { ArrowUpRight, ArrowDownRight, Users, Target, Clock, AlertTriangle } from 'lucide-react';

interface KPIStatsProps {
    sessions: any[];
    coachingItems: any[];
}

export const KPIStats = ({ sessions, coachingItems }: KPIStatsProps) => {
    const avgScore = sessions.length > 0
        ? (sessions.reduce((acc, s) => acc + s.score, 0) / sessions.length).toFixed(1)
        : '0';

    const todaySessions = sessions.length.toString();

    const avgDuration = sessions.length > 0
        ? "04:45" // For demo, we'd need a utility to avg 05:24 format strings
        : "0:00";

    const issuesCount = sessions.filter(s => s.status === '이슈 감지' || s.status === '심층 분석 필요').length.toString();

    const stats = [
        {
            name: '평균 상담 점수',
            value: avgScore,
            change: '+1.2%',
            trend: 'up',
            icon: Target,
            color: 'text-blue-500',
        },
        {
            name: '오늘의 평가 건수',
            value: todaySessions,
            change: '+12%',
            trend: 'up',
            icon: Users,
            color: 'text-emerald-500',
        },
        {
            name: '평균 통화 시간',
            value: avgDuration,
            change: '-15s',
            trend: 'down',
            icon: Clock,
            color: 'text-purple-500',
        },
        {
            name: '이상 징후 감지',
            value: issuesCount,
            change: '+1',
            trend: 'up',
            icon: AlertTriangle,
            color: 'text-rose-500',
        },
    ];

    return (
        <>
            {stats.map((stat, index) => (
                <Card
                    key={index}
                    className="flex flex-col justify-between group cursor-pointer hover:border-accent/40 active:scale-[0.98] transition-all"
                    onClick={() => {
                        if (stat.name === '이상 징후 감지') {
                            document.querySelector('#alert-panel')?.scrollIntoView({ behavior: 'smooth' });
                        } else {
                            window.location.href = '/analysis';
                        }
                    }}
                >
                    <div className="flex justify-between items-start">
                        <div className={stat.color}>
                            <stat.icon className="w-8 h-8" />
                        </div>
                        <div className={`flex items-center gap-1 text-sm ${stat.trend === 'up' ? 'text-emerald-500' : 'text-rose-500'
                            }`}>
                            {stat.trend === 'up' ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                            {stat.change}
                        </div>
                    </div>
                    <div className="mt-4">
                        <p className="text-[10px] text-foreground/40 uppercase tracking-tighter">{stat.name}</p>
                        <h3 className="text-2xl font-bold mt-1 group-hover:text-accent transition-colors">{stat.value}</h3>
                    </div>
                </Card>
            ))}
        </>
    );
};
