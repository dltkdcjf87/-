"use client";

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, FileBarChart, Users, Settings, MessageSquare, Brain } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
    { name: '대시보드', href: '/', icon: LayoutDashboard },
    { name: '상담 분석', href: '/analysis', icon: FileBarChart },
    { name: '코칭 센터', href: '/coaching', icon: Brain },
    { name: '베스트 사례', href: '/library', icon: MessageSquare },
    { name: '설정', href: '/settings', icon: Settings },
];

export const Sidebar = () => {
    const pathname = usePathname();

    return (
        <aside className="fixed left-0 top-0 h-screen w-64 liquid-glass border-r-0 rounded-none z-50 p-4 hidden md:flex flex-col">
            <div className="flex items-center gap-2 mb-10 px-2 mt-4">
                <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
                    <Brain className="text-white w-6 h-6" />
                </div>
                <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-emerald-400">
                    AI QA Connect
                </span>
            </div>

            <nav className="flex-1 space-y-2">
                {navItems.map((item) => (
                    <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 group',
                            pathname === item.href
                                ? 'bg-accent/20 text-accent font-medium'
                                : 'text-foreground/60 hover:bg-white/5 hover:text-foreground'
                        )}
                    >
                        <item.icon className={cn('w-5 h-5 transition-transform group-hover:scale-110')} />
                        {item.name}
                    </Link>
                ))}
            </nav>

            <div className="mt-auto px-2 pb-4">
                <div className="p-4 bg-white/5 rounded-2xl">
                    <p className="text-xs text-foreground/40 mb-1">현재 상태</p>
                    <div className="flex items-center gap-2">
                        <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                        <span className="text-sm font-medium">AI QA Agent Active</span>
                    </div>
                </div>
            </div>
        </aside>
    );
};
