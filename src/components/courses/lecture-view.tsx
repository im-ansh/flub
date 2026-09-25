"use client";

import { useAppStore, type CourseTest, type TestQuestion } from "@/store/app-store";
import { ArrowLeft, Play, FileText } from "lucide-react";
import { useState, useEffect } from "react";
import { TestView } from "./test-view";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function LectureView({ onBack }: { onBack: () => void }) {
  const { activeLectureId, lectures } = useAppStore();
  const lecture = lectures.find((l) => l.id === activeLectureId);
  const [tests, setTests] = useState<CourseTest[]>([]);
  const [activeTestId, setActiveTestId] = useState<string | null>(null);

  useEffect(() => {
    if (!activeLectureId) return;
    fetch(`${API_URL}/api/lectures/${activeLectureId}/tests`)
      .then((r) => r.ok ? r.json() : [])
      .then((data) => setTests(data || []))
      .catch(() => setTests([]));
  }, [activeLectureId]);

  if (!lecture) return null;

  if (activeTestId) {
    const test = tests.find((t) => t.id === activeTestId);
    if (test) return <TestView test={test} onBack={() => setActiveTestId(null)} />;
  }

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      <div className="h-14 border-b border-border flex items-center px-5 shrink-0 gap-3">
        <button onClick={onBack} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <h2 className="font-semibold text-sm text-foreground truncate">{lecture.title}</h2>
      </div>

      <div className="flex-1 overflow-y-auto scrollbar-thin">
        {/* Video Player */}
        {lecture.videoUrl && (
          <div className="bg-black aspect-video max-h-[50vh] flex items-center justify-center">
            <video src={lecture.videoUrl} controls className="w-full h-full object-contain" />
          </div>
        )}

        <div className="p-5 max-w-2xl space-y-4">
          {lecture.description && (
            <p className="text-xs text-muted-foreground leading-relaxed">{lecture.description}</p>
          )}

          {/* Tests */}
          {tests.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-[10px] font-semibold uppercase text-muted-foreground tracking-wider">Tests</h3>
              {tests.map((test) => (
                <button
                  key={test.id}
                  onClick={() => setActiveTestId(test.id)}
                  className="w-full text-left p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors flex items-center gap-3"
                >
                  <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                  <div className="flex-1">
                    <span className="text-xs font-medium text-foreground">{test.title}</span>
                    <span className="text-[10px] text-muted-foreground ml-2">{test.questions?.length || 0} questions</span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
