"use client";

import { useAppStore, type Course, type CoursePlayable } from "@/store/app-store";
import { useState, useEffect } from "react";
import { X, Plus, Trash2, Edit3, Save, Sparkles, BookOpen, Layers, PlayCircle, Code2, AlertTriangle, Check, Loader2 } from "lucide-react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

const DEFAULT_PLAYABLE_TEMPLATES: Record<string, string> = {
  html: `<div style="text-align: center; padding: 20px;">
  <h2>Interactive Counter</h2>
  <div id="counter" style="font-size: 48px; font-weight: bold; margin: 20px; color: #38bdf8;">0</div>
  <button id="dec" style="padding: 8px 16px; margin: 4px; background: #27272a; color: white; border: 1px solid #3f3f46; border-radius: 6px;">- Decrement</button>
  <button id="inc" style="padding: 8px 16px; margin: 4px; background: #0284c7; color: white; border: none; border-radius: 6px;">+ Increment</button>
</div>

<script>
  let count = 0;
  const el = document.getElementById('counter');
  document.getElementById('inc').onclick = () => {
    count++;
    el.innerText = count;
    console.log('Count incremented to:', count);
  };
  document.getElementById('dec').onclick = () => {
    count--;
    el.innerText = count;
    console.log('Count decremented to:', count);
  };
</script>`,
  javascript: `// Interactive Algorithm Runner
function fibonacci(n) {
  let seq = [0, 1];
  for (let i = 2; i < n; i++) {
    seq.push(seq[i - 1] + seq[i - 2]);
  }
  return seq;
}

console.log("Fibonacci numbers (10):", fibonacci(10));
return fibonacci(10);`,
  python: `# Interactive Python Playground
def quicksort(arr):
    if len(arr) <= 1:
        return arr
    pivot = arr[len(arr) // 2]
    left = [x for x in arr if x < pivot]
    middle = [x for x in arr if x == pivot]
    right = [x for x in arr if x > pivot]
    return quicksort(left) + middle + quicksort(right)

nums = [3, 6, 8, 10, 1, 2, 1]
print("Original:", nums)
print("Sorted:", quicksort(nums))`
};

export function CourseEditorModal({ courseId, onClose }: { courseId: string; onClose: () => void }) {
  const { courses, activeServerId, fetchCourses, fetchLectures, deleteCourse, updateCourse, currentUser } = useAppStore();
  const course = courses.find((c) => c.id === courseId);

  const [activeTab, setActiveTab] = useState<"info" | "lectures" | "playables">("info");
  const [title, setTitle] = useState(course?.title || "");
  const [description, setDescription] = useState(course?.description || "");
  
  // Lectures state
  const [lectures, setLectures] = useState<any[]>([]);
  const [newLectureTitle, setNewLectureTitle] = useState("");
  const [newLectureDesc, setNewLectureDesc] = useState("");
  const [newLectureVideo, setNewLectureVideo] = useState("");

  // Playables state
  const [playables, setPlayables] = useState<CoursePlayable[]>([]);
  const [newPlayableTitle, setNewPlayableTitle] = useState("");
  const [newPlayableDesc, setNewPlayableDesc] = useState("");
  const [newPlayableLang, setNewPlayableLang] = useState<"html" | "javascript" | "python">("html");
  const [newPlayableCode, setNewPlayableCode] = useState(DEFAULT_PLAYABLE_TEMPLATES.html);

  const [saving, setSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load course details, lectures and playables
  useEffect(() => {
    if (course) {
      setTitle(course.title);
      setDescription(course.description || "");
    }

    // Load lectures
    fetch(`${API_URL}/api/courses/${courseId}`)
      .then((r) => (r.ok ? r.json() : { lectures: [] }))
      .then((data) => setLectures(data.lectures || []))
      .catch(() => {});

    // Load playables
    fetch(`${API_URL}/api/courses/${courseId}/playables`)
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => setPlayables(data || []))
      .catch(() => {});
  }, [courseId, course]);

  const handleSaveCourseInfo = async () => {
    if (!title.trim()) return;
    setSaving(true);
    try {
      await updateCourse(courseId, { title: title.trim(), description: description.trim() });
      if (activeServerId) await fetchCourses(activeServerId);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2000);
    } catch (e) {
      console.error(e);
    } finally {
      setSaving(false);
    }
  };

  const handleAddLecture = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLectureTitle.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/lectures`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newLectureTitle.trim(),
          description: newLectureDesc.trim(),
          videoUrl: newLectureVideo.trim() || null,
          sortOrder: lectures.length,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setLectures((prev) => [...prev, created]);
        setNewLectureTitle("");
        setNewLectureDesc("");
        setNewLectureVideo("");
        if (activeServerId) fetchCourses(activeServerId);
      }
    } catch (e) {}
  };

  const handleDeleteLecture = async (lectureId: string) => {
    if (!confirm("Are you sure you want to delete this lecture?")) return;
    try {
      const res = await fetch(`${API_URL}/api/lectures/${lectureId}`, { method: "DELETE" });
      if (res.ok) {
        setLectures((prev) => prev.filter((l) => l.id !== lectureId));
        if (activeServerId) fetchCourses(activeServerId);
      }
    } catch (e) {}
  };

  const handleAddPlayable = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlayableTitle.trim()) return;
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/playables`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newPlayableTitle.trim(),
          description: newPlayableDesc.trim(),
          language: newPlayableLang,
          code: newPlayableCode,
        }),
      });
      if (res.ok) {
        const created = await res.json();
        setPlayables((prev) => [...prev, created]);
        setNewPlayableTitle("");
        setNewPlayableDesc("");
        setNewPlayableCode(DEFAULT_PLAYABLE_TEMPLATES[newPlayableLang] || "");
      }
    } catch (e) {}
  };

  const handleDeletePlayable = async (playableId: string) => {
    if (!confirm("Are you sure you want to delete this playable?")) return;
    try {
      const res = await fetch(`${API_URL}/api/courses/${courseId}/playables/${playableId}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setPlayables((prev) => prev.filter((p) => p.id !== playableId));
      }
    } catch (e) {}
  };

  const handleDeleteCourse = async () => {
    try {
      await deleteCourse(courseId);
      if (activeServerId) await fetchCourses(activeServerId);
      onClose();
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 md:p-8 animate-in fade-in duration-200">
      <div className="w-full max-w-4xl h-[88vh] bg-background border border-border rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Header Titlebar */}
        <div className="h-14 bg-card/90 border-b border-border px-5 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold">
              <Edit3 className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
                <span>Course Studio</span>
                <span className="text-[10px] uppercase font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">Editor</span>
              </h2>
              <p className="text-[10px] text-muted-foreground truncate max-w-md">{course?.title || "Editing Course"}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-3 py-1.5 rounded-lg border border-red-500/30 text-red-400 hover:bg-red-500/10 text-xs font-semibold flex items-center gap-1.5 transition-colors"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span>Delete Course</span>
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="h-11 bg-card/50 border-b border-border px-5 flex items-center gap-2 shrink-0">
          <button
            onClick={() => setActiveTab("info")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === "info" ? "bg-muted text-emerald-400 border border-border/50 shadow-sm" : "text-muted-foreground hover:text-foreground/90"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Course Details
          </button>
          <button
            onClick={() => setActiveTab("lectures")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === "lectures" ? "bg-muted text-emerald-400 border border-border/50 shadow-sm" : "text-muted-foreground hover:text-foreground/90"
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Lectures ({lectures.length})
          </button>
          <button
            onClick={() => setActiveTab("playables")}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeTab === "playables" ? "bg-muted text-emerald-400 border border-border/50 shadow-sm" : "text-muted-foreground hover:text-foreground/90"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" /> Playables ({playables.length})
          </button>
        </div>

        {/* Main Editor Body */}
        <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
          
          {/* TAB 1: COURSE DETAILS */}
          {activeTab === "info" && (
            <div className="max-w-2xl space-y-6">
              <div>
                <label className="block text-xs font-semibold text-foreground/80 mb-2">Course Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Master Modern Fullstack Systems"
                  className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-sm text-foreground focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-foreground/80 mb-2">Course Overview / Description</label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Explain what learners will build, master, and discover in this course..."
                  rows={5}
                  className="w-full bg-card border border-border rounded-xl px-4 py-2.5 text-xs text-foreground focus:outline-none focus:border-emerald-500 transition-colors resize-none leading-relaxed"
                />
              </div>

              <div className="flex items-center gap-3 pt-2">
                <button
                  onClick={handleSaveCourseInfo}
                  disabled={saving || !title.trim()}
                  className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-semibold text-xs transition-all flex items-center gap-1.5 disabled:opacity-50 shadow-md"
                >
                  {saving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : saveSuccess ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
                  <span>{saveSuccess ? "Saved Successfully!" : "Save Changes"}</span>
                </button>
              </div>
            </div>
          )}

          {/* TAB 2: LECTURES */}
          {activeTab === "lectures" && (
            <div className="space-y-6">
              {/* Add New Lecture Form */}
              <div className="p-4 rounded-xl bg-card/60 border border-border space-y-3">
                <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                  <Plus className="w-3.5 h-3.5" /> Add New Lecture
                </h3>
                <form onSubmit={handleAddLecture} className="space-y-3">
                  <input
                    type="text"
                    value={newLectureTitle}
                    onChange={(e) => setNewLectureTitle(e.target.value)}
                    placeholder="Lecture title..."
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
                  />
                  <textarea
                    value={newLectureDesc}
                    onChange={(e) => setNewLectureDesc(e.target.value)}
                    placeholder="Lecture description or notes..."
                    rows={2}
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500 resize-none"
                  />
                  <input
                    type="text"
                    value={newLectureVideo}
                    onChange={(e) => setNewLectureVideo(e.target.value)}
                    placeholder="Video URL (optional, e.g. MP4 or YouTube embed)..."
                    className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    type="submit"
                    disabled={!newLectureTitle.trim()}
                    className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors"
                  >
                    Add Lecture
                  </button>
                </form>
              </div>

              {/* Lecture List */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-muted-foreground">Existing Lectures ({lectures.length})</h3>
                {lectures.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground bg-card/30 rounded-xl border border-border/60">
                    No lectures created yet. Use the form above to add your first lecture.
                  </div>
                ) : (
                  lectures.map((lec, idx) => (
                    <div
                      key={lec.id}
                      className="p-3.5 rounded-xl bg-card/80 border border-border flex items-start justify-between gap-3 group hover:border-border/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-7 h-7 rounded-lg bg-muted text-foreground/80 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                          {idx + 1}
                        </div>
                        <div>
                          <h4 className="font-semibold text-xs text-foreground/90">{lec.title}</h4>
                          {lec.description && (
                            <p className="text-[11px] text-muted-foreground mt-0.5 line-clamp-2">{lec.description}</p>
                          )}
                          {lec.video_url && (
                            <div className="text-[10px] text-emerald-400 flex items-center gap-1 mt-1 font-mono">
                              <PlayCircle className="w-3 h-3" /> {lec.video_url}
                            </div>
                          )}
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeleteLecture(lec.id)}
                        className="p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors shrink-0"
                        title="Delete lecture"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 3: PLAYABLES (Interactive Coding Elements) */}
          {activeTab === "playables" && (
            <div className="space-y-6">
              {/* Add New Playable Form */}
              <div className="p-5 rounded-xl bg-card/60 border border-border space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" /> Code Interactive "Playable"
                  </h3>
                  <div className="flex items-center gap-1 bg-card p-0.5 rounded-lg border border-border">
                    {(["html", "javascript", "python"] as const).map((lang) => (
                      <button
                        key={lang}
                        type="button"
                        onClick={() => {
                          setNewPlayableLang(lang);
                          setNewPlayableCode(DEFAULT_PLAYABLE_TEMPLATES[lang] || "");
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase transition-all ${
                          newPlayableLang === lang
                            ? "bg-emerald-500 text-white"
                            : "text-muted-foreground hover:text-foreground/90"
                        }`}
                      >
                        {lang}
                      </button>
                    ))}
                  </div>
                </div>

                <form onSubmit={handleAddPlayable} className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <input
                      type="text"
                      value={newPlayableTitle}
                      onChange={(e) => setNewPlayableTitle(e.target.value)}
                      placeholder="Playable Title (e.g. Interactive Audio Synthesizer, CSS 3D Cube)..."
                      className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
                    />
                    <input
                      type="text"
                      value={newPlayableDesc}
                      onChange={(e) => setNewPlayableDesc(e.target.value)}
                      placeholder="Instructions or challenge prompt..."
                      className="w-full bg-card border border-border rounded-lg px-3 py-2 text-xs text-foreground focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-[10px] font-mono text-muted-foreground">Interactive Source Code ({newPlayableLang.toUpperCase()}):</label>
                      <button
                        type="button"
                        onClick={() => setNewPlayableCode(DEFAULT_PLAYABLE_TEMPLATES[newPlayableLang] || "")}
                        className="text-[10px] text-emerald-400 hover:underline"
                      >
                        Load Template Preset
                      </button>
                    </div>
                    <textarea
                      value={newPlayableCode}
                      onChange={(e) => setNewPlayableCode(e.target.value)}
                      rows={8}
                      className="w-full bg-background font-mono text-xs text-foreground/90 p-3 rounded-lg border border-border focus:outline-none focus:border-emerald-500 resize-none leading-relaxed"
                      spellCheck={false}
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!newPlayableTitle.trim()}
                    className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg text-xs font-semibold disabled:opacity-50 transition-colors shadow-sm flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Create Playable</span>
                  </button>
                </form>
              </div>

              {/* Playables List */}
              <div className="space-y-2.5">
                <h3 className="text-xs font-semibold text-muted-foreground">Course Playables ({playables.length})</h3>
                {playables.length === 0 ? (
                  <div className="p-6 text-center text-xs text-muted-foreground bg-card/30 rounded-xl border border-border/60">
                    No playables yet. Create code playables above to allow learners to interact and experiment live!
                  </div>
                ) : (
                  playables.map((p) => (
                    <div
                      key={p.id}
                      className="p-3.5 rounded-xl bg-card/80 border border-border flex items-start justify-between gap-3 group hover:border-border/50 transition-colors"
                    >
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0 mt-0.5">
                          <Code2 className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="font-semibold text-xs text-foreground/90">{p.title}</h4>
                            <span className="text-[9px] uppercase font-bold px-1.5 py-0.5 rounded bg-muted text-muted-foreground">
                              {p.language || "html"}
                            </span>
                          </div>
                          {p.description && (
                            <p className="text-[11px] text-muted-foreground mt-0.5">{p.description}</p>
                          )}
                          <div className="text-[10px] font-mono text-muted-foreground mt-1 line-clamp-1">
                            {p.code ? p.code.slice(0, 100) + "..." : ""}
                          </div>
                        </div>
                      </div>

                      <button
                        onClick={() => handleDeletePlayable(p.id)}
                        className="p-1.5 text-muted-foreground hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors shrink-0"
                        title="Delete playable"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4">
            <div className="bg-card border border-border rounded-xl p-6 max-w-sm w-full space-y-4 shadow-2xl">
              <div className="flex items-center gap-3 text-red-400">
                <AlertTriangle className="w-6 h-6" />
                <h3 className="font-bold text-sm text-foreground">Delete Course?</h3>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">
                This action is permanent and will delete all lectures, tests, and playables associated with this course.
              </p>
              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-muted text-foreground/80 hover:bg-accent"
                >
                  Cancel
                </button>
                <button
                  onClick={handleDeleteCourse}
                  className="px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-red-500 hover:bg-red-600 text-white"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
