"use client";

import React from 'react';
import { Card } from '@/components/ui/Card';
import { ArrowRight, Sparkles, MessageSquare } from 'lucide-react';
import { motion } from 'framer-motion';

interface FeedbackProps {
    original: string;
    improved: string;
    reason: string;
}

export const ImprovedFeedback = ({ original, improved, reason }: FeedbackProps) => {
    return (
        <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
                <div className="space-y-2">
                    <span className="text-[10px] font-bold text-foreground/40 uppercase px-2">기존 발화</span>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5 text-sm text-foreground/60 italic">
                        "{original}"
                    </div>
                </div>

                <div className="hidden md:flex justify-center">
                    <motion.div
                        animate={{ x: [0, 5, 0] }}
                        transition={{ repeat: Infinity, duration: 2 }}
                    >
                        <ArrowRight className="text-accent" />
                    </motion.div>
                </div>

                <div className="space-y-2">
                    <span className="text-[10px] font-bold text-accent uppercase px-2 flex items-center gap-1">
                        <Sparkles className="w-3 h-3" /> 개선 제안
                    </span>
                    <motion.div
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="p-4 bg-accent/10 rounded-2xl border border-accent/20 text-sm font-medium text-foreground"
                    >
                        "{improved}"
                    </motion.div>
                </div>
            </div>

            <Card className="bg-emerald-500/5 border-emerald-500/10 py-3 px-4">
                <p className="text-xs leading-relaxed text-emerald-500/80">
                    <strong>AI 분석:</strong> {reason}
                </p>
            </Card>
        </div>
    );
};
