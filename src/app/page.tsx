"use client";

import React, { useState, useEffect } from "react";
import { KPIStats } from "@/components/dashboard/KPIStats";
import { AlertPanel } from "@/components/dashboard/AlertPanel";
import { SentimentTimeline } from "@/components/dashboard/SentimentTimeline";
import { KeywordCloud } from "@/components/dashboard/KeywordCloud";
import { XAIPanel } from "@/components/analysis/XAIRating";
import { ReportModal } from "@/components/dashboard/ReportModal";
import { CoachingModal } from "@/components/dashboard/CoachingModal";
import { Sparkles, MousePointer2, Type, Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const [sessions, setSessions] = useState([]);
  const [coachingItems, setCoachingItems] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [showReportModal, setShowReportModal] = useState(false);
  const [showCoachingModal, setShowCoachingModal] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [dyslexicFont, setDyslexicFont] = useState(false);

  // Initialize accessibility from localStorage
  useEffect(() => {
    const savedFocus = localStorage.getItem("focusMode") === "true";
    const savedDyslexic = localStorage.getItem("dyslexicFont") === "true";
    setFocusMode(savedFocus);
    setDyslexicFont(savedDyslexic);
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [sessionRes, coachingRes] = await Promise.all([
          fetch('http://localhost:8000/api/sessions'),
          fetch('http://localhost:8000/api/coaching')
        ]);
        const sessionData = await sessionRes.json();
        const coachingData = await coachingRes.json();
        setSessions(sessionData);
        setCoachingItems(coachingData);
      } catch (err) {
        console.error("Failed to fetch dashboard data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  // Apply accessibility features
  useEffect(() => {
    if (focusMode) {
      document.body.classList.add("focus-mode");
    } else {
      document.body.classList.remove("focus-mode");
    }
    localStorage.setItem("focusMode", focusMode.toString());
  }, [focusMode]);

  useEffect(() => {
    if (dyslexicFont) {
      document.body.classList.add("dyslexic-mode");
    } else {
      document.body.classList.remove("dyslexic-mode");
    }
    localStorage.setItem("dyslexicFont", dyslexicFont.toString());
  }, [dyslexicFont]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-40 gap-4">
        <Loader2 className="w-10 h-10 text-accent animate-spin" />
        <p className="text-foreground/40 font-bold animate-pulse">대시보드 데이터 분석 중...</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-700 slide-in-from-bottom-4">
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">슈퍼바이저 대시보드</h1>
          <p className="text-foreground/60 mt-1">실시간 상담 품질 및 AI QA 분석 현황</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowCoachingModal(true)}
            className="px-4 py-2 liquid-glass rounded-xl flex items-center gap-2 text-sm hover:scale-105 active:scale-95 transition-all group border border-accent/20"
          >
            <Sparkles className="w-4 h-4 text-accent group-hover:animate-pulse" />
            <span>AI 가이드 추천: <strong className="text-accent">{coachingItems.length}건</strong></span>
          </button>
          <button
            onClick={() => setShowReportModal(true)}
            className="px-6 py-2 bg-accent text-white rounded-xl font-medium hover:bg-blue-600 transition-all hover:scale-105 active:scale-95 shadow-lg shadow-accent/20"
          >
            리포트 생성
          </button>
        </div>
      </div>

      {/* Bento Grid Layout */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPIStats sessions={sessions} coachingItems={coachingItems} />

        {/* Row 2 */}
        <SentimentTimeline />
        <KeywordCloud />

        {/* Row 3 - Alerts and XAI */}
        <AlertPanel />
        <XAIPanel />
      </div>

      {/* Floating Accessibility Toggles */}
      <div className="fixed bottom-8 right-8 flex flex-col gap-3 z-40">
        <button
          onClick={() => setFocusMode(!focusMode)}
          className={cn(
            "w-12 h-12 liquid-glass rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-xl",
            focusMode ? "bg-accent text-white border-accent" : "text-foreground/60"
          )}
          title="포커스 모드"
        >
          <MousePointer2 className="w-5 h-5" />
        </button>
        <button
          onClick={() => setDyslexicFont(!dyslexicFont)}
          className={cn(
            "w-12 h-12 liquid-glass rounded-full flex items-center justify-center hover:scale-110 transition-all shadow-xl",
            dyslexicFont ? "bg-accent text-white border-accent" : "text-foreground/60"
          )}
          title="난독증 폰트"
        >
          <Type className="w-5 h-5" />
        </button>
      </div>

      <ReportModal
        isOpen={showReportModal}
        onClose={() => setShowReportModal(false)}
      />

      <CoachingModal
        isOpen={showCoachingModal}
        onClose={() => setShowCoachingModal(false)}
        items={coachingItems}
      />
    </div>
  );
}
