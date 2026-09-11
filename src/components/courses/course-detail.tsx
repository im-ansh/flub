"use client";

import { useAppStore } from "@/store/app-store";
import { ArrowLeft, Play, FileText, ChevronRight } from "lucide-react";
import { useEffect } from "react";
import { LectureView } from "./lecture-view";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "http://localhost:8788";

export function CourseDetail({ onBack }: { onBack: () => void }) {
  const { activeCourseId, courses, lectures, fetchLectures, activeLectureId, setActiveLectureId } = useAppStore();
  const course = courses.find((c) => c.id === activeCourseId);

  useEffect(() => {
    if (activeCourseId) fetchLectures(activeCourseId);
  }, [activeCourseId, fetchLectures]);

  if (!course) return null;

  if (activeLectureId) {
    return <LectureView onBack={() => setActiveLectureId(null)} />;
  }

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      <div className="h-14 border-b border-border flex items-center px-5 shrink-0 gap-3">
        <button onClick={onBack} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="min-w-0">
          <h2 className="font-semibold text-sm text-foreground truncate">{course.title}</h2>
          <p className="text-[10px] text-muted-foreground truncate">{lectures.length} lectures</p>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        <div className="max-w-2xl space-y-2">
          {course.description && (
            <p className="text-xs text-muted-foreground mb-4 border-l-2 border-border pl-3">{course.description}</p>
          )}

          {lectures.length === 0 ? (
            <div className="py-12 text-center">
              <Play className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
              <p className="text-xs text-muted-foreground">No lectures yet.</p>
            </div>
          ) : (
            lectures.map((lecture, idx) => (
              <button
                key={lecture.id}
                onClick={() => setActiveLectureId(lecture.id)}
                className="w-full text-left p-3 rounded-lg border border-border hover:bg-accent/50 transition-colors group flex items-center gap-3"
              >
                <div className="w-8 h-8 rounded-md bg-muted flex items-center justify-center shrink-0 text-xs font-medium text-muted-foreground">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs font-medium text-foreground truncate">{lecture.title}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    {lecture.videoUrl && <span className="text-[10px] text-muted-foreground flex items-center gap-0.5"><Play className="w-2.5 h-2.5" /> Video</span>}
                    {lecture.testCount > 0 && <span className="text-[10px] text-muted-foreground flex items-center gap-0.5"><FileText className="w-2.5 h-2.5" /> {lecture.testCount} test{lecture.testCount > 1 ? "s" : ""}</span>}
                  </div>
                </div>
                <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/40 group-hover:text-muted-foreground shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
