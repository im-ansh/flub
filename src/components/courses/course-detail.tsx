"use client";

import { useAppStore, type CoursePlayable } from "@/store/app-store";
import { ArrowLeft, Play, FileText, ChevronRight, Sparkles, Code2, Edit3, Trash2, AlertTriangle, Layers, BookOpen } from "lucide-react";
import { useEffect, useState } from "react";
import { LectureView } from "./lecture-view";
import { CourseEditorModal } from "./course-editor-modal";
import { PlayableRunner } from "./playable-runner";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function CourseDetail({ onBack }: { onBack: () => void }) {
  const { 
    activeCourseId, 
    courses, 
    lectures, 
    fetchLectures, 
    activeLectureId, 
    setActiveLectureId, 
    currentUser, 
    deleteCourse,
    fetchCourses,
    activeServerId
  } = useAppStore();

  const [activeTab, setActiveTab] = useState<"lectures" | "playables">("lectures");
  const [playables, setPlayables] = useState<CoursePlayable[]>([]);
  const [activePlayable, setActivePlayable] = useState<CoursePlayable | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const course = courses.find((c) => c.id === activeCourseId);

  useEffect(() => {
    if (activeCourseId) {
      fetchLectures(activeCourseId);
      // Fetch playables
      fetch(`${API_URL}/api/courses/${activeCourseId}/playables`)
        .then((r) => (r.ok ? r.json() : []))
        .then((data) => setPlayables(data || []))
        .catch(() => setPlayables([]));
    }
  }, [activeCourseId, fetchLectures, showEditor]);

  if (!course) return null;

  if (activeLectureId) {
    return <LectureView onBack={() => setActiveLectureId(null)} />;
  }

  const isCreatorOrAdmin = currentUser.id === course.creatorId || currentUser.role === "Admin" || currentUser.role === "Moderator";

  const handleDelete = async () => {
    if (!activeCourseId) return;
    await deleteCourse(activeCourseId);
    if (activeServerId) await fetchCourses(activeServerId);
    onBack();
  };

  return (
    <div className="flex-1 flex flex-col bg-background h-full overflow-hidden">
      {/* Header Titlebar */}
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 gap-3 bg-card/60">
        <div className="flex items-center gap-3 min-w-0">
          <button 
            onClick={onBack} 
            className="p-1.5 rounded-lg text-muted-foreground hover:text-foreground hover:bg-accent transition-colors shrink-0"
            title="Back to courses"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
          <div className="min-w-0">
            <h2 className="font-bold text-sm text-foreground truncate">{course.title}</h2>
            <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
              <span>{lectures.length} lectures</span>
              <span>•</span>
              <span className="text-emerald-400 font-medium">{playables.length} playables</span>
            </div>
          </div>
        </div>

        {/* Creator / Admin Action Buttons */}
        <div className="flex items-center gap-2">
          {isCreatorOrAdmin && (
            <>
              <button
                onClick={() => setShowEditor(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-muted text-foreground hover:bg-accent border border-border/50 transition-colors shadow-sm"
              >
                <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Edit Course</span>
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="p-1.5 rounded-lg text-muted-foreground hover:text-red-400 hover:bg-red-500/10 transition-colors"
                title="Delete Course"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Tabs navigation: Lectures vs Playables */}
      <div className="h-11 border-b border-border px-5 flex items-center gap-2 shrink-0 bg-muted/20">
        <button
          onClick={() => { setActiveTab("lectures"); setActivePlayable(null); }}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "lectures" && !activePlayable
              ? "bg-foreground text-background shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Lectures ({lectures.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("playables")}
          className={`flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
            activeTab === "playables"
              ? "bg-emerald-500 text-white shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>Playables ({playables.length})</span>
        </button>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        <div className="max-w-3xl space-y-4">
          
          {course.description && (
            <div className="p-4 rounded-xl bg-card border border-border shadow-sm text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground block mb-1">About this course:</span>
              {course.description}
            </div>
          )}

          {/* ACTIVE PLAYABLE RUNNER IF OPEN */}
          {activePlayable ? (
            <div className="space-y-3">
              <button
                onClick={() => setActivePlayable(null)}
                className="flex items-center gap-1.5 text-xs text-emerald-400 hover:underline mb-2 font-medium"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to playables list
              </button>
              <PlayableRunner playable={activePlayable} onClose={() => setActivePlayable(null)} />
            </div>
          ) : activeTab === "playables" ? (
            /* PLAYABLES LIST */
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Interactive Playables</h3>
                {isCreatorOrAdmin && (
                  <button
                    onClick={() => setShowEditor(true)}
                    className="text-xs font-semibold text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <span>+ Code Playable</span>
                  </button>
                )}
              </div>

              {playables.length === 0 ? (
                <div className="py-14 text-center border border-dashed border-border rounded-2xl p-6 bg-card/40">
                  <Sparkles className="w-10 h-10 text-emerald-400/40 mx-auto mb-2 animate-pulse" />
                  <h4 className="text-sm font-semibold text-foreground mb-1">No interactive playables yet</h4>
                  <p className="text-xs text-muted-foreground max-w-sm mx-auto mb-4">
                    Playables allow learners to test, tweak, and run interactive code widgets directly in this course.
                  </p>
                  {isCreatorOrAdmin && (
                    <button
                      onClick={() => setShowEditor(true)}
                      className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold transition-all shadow-md"
                    >
                      Create First Playable
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid gap-3">
                  {playables.map((p) => (
                    <button
                      key={p.id}
                      onClick={() => setActivePlayable(p)}
                      className="w-full text-left p-4 rounded-xl border border-border bg-card hover:border-emerald-500/50 hover:bg-accent/40 transition-all group flex items-start justify-between gap-4 shadow-sm"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                          <Code2 className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-sm text-foreground group-hover:text-emerald-400 transition-colors truncate">
                              {p.title}
                            </h4>
                            <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-muted text-foreground/80">
                              {p.language || "html"}
                            </span>
                          </div>
                          <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                            {p.description || "Interactive playable element. Click to open live sandbox."}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-emerald-400 group-hover:translate-x-0.5 transition-transform shrink-0 mt-1">
                        <span>Launch Playable</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* LECTURES LIST */
            <div className="space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Curriculum</h3>
              {lectures.length === 0 ? (
                <div className="py-14 text-center border border-dashed border-border rounded-2xl p-6 bg-card/40">
                  <Play className="w-8 h-8 text-muted-foreground/30 mx-auto mb-2" />
                  <p className="text-xs text-muted-foreground mb-3">No lectures available in this course yet.</p>
                  {isCreatorOrAdmin && (
                    <button
                      onClick={() => setShowEditor(true)}
                      className="px-3.5 py-1.5 rounded-lg bg-foreground text-background text-xs font-semibold"
                    >
                      Add Lectures in Editor
                    </button>
                  )}
                </div>
              ) : (
                lectures.map((lecture, idx) => (
                  <button
                    key={lecture.id}
                    onClick={() => setActiveLectureId(lecture.id)}
                    className="w-full text-left p-3.5 rounded-xl border border-border bg-card hover:bg-accent/50 hover:border-border/50 transition-all group flex items-center gap-3.5 shadow-sm"
                  >
                    <div className="w-8 h-8 rounded-lg bg-muted flex items-center justify-center shrink-0 text-xs font-bold text-muted-foreground group-hover:bg-foreground group-hover:text-background transition-colors">
                      {idx + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-xs font-semibold text-foreground truncate">{lecture.title}</h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        {lecture.videoUrl && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <Play className="w-2.5 h-2.5 text-emerald-400" /> Video
                          </span>
                        )}
                        {lecture.testCount > 0 && (
                          <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                            <FileText className="w-2.5 h-2.5 text-emerald-400" /> {lecture.testCount} test{lecture.testCount > 1 ? "s" : ""}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-foreground shrink-0 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Editor Modal */}
      {showEditor && (
        <CourseEditorModal
          courseId={course.id}
          onClose={() => {
            setShowEditor(false);
            if (activeCourseId) fetchLectures(activeCourseId);
          }}
        />
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
          <div className="bg-card border border-border rounded-xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
            <div className="flex items-center gap-3 text-red-400">
              <AlertTriangle className="w-6 h-6" />
              <h3 className="font-bold text-sm text-foreground">Delete Course?</h3>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Are you sure you want to permanently delete <strong className="text-foreground/90">"{course.title}"</strong>? All lectures, tests, and playables will be deleted.
            </p>
            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-muted text-foreground/80 hover:bg-accent"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-500 hover:bg-red-600 text-white shadow-sm"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
