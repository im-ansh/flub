"use client";

import { useAppStore } from "@/store/app-store";
import { useState } from "react";
import { X, Plus, Trash2, Upload } from "lucide-react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "http://localhost:8788";

interface LectureDraft {
  title: string;
  description: string;
  videoFile: File | null;
  tests: TestDraft[];
}
interface TestDraft {
  title: string;
  questions: QuestionDraft[];
}
interface QuestionDraft {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export function CreateCourseModal({ onClose }: { onClose: () => void }) {
  const { activeServerId, currentUser, fetchCourses } = useAppStore();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [lectures, setLectures] = useState<LectureDraft[]>([]);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState<"info" | "lectures">("info");

  const addLecture = () => {
    setLectures((prev) => [...prev, { title: "", description: "", videoFile: null, tests: [] }]);
  };

  const updateLecture = (idx: number, updates: Partial<LectureDraft>) => {
    setLectures((prev) => prev.map((l, i) => i === idx ? { ...l, ...updates } : l));
  };

  const removeLecture = (idx: number) => {
    setLectures((prev) => prev.filter((_, i) => i !== idx));
  };

  const addTest = (lectureIdx: number) => {
    setLectures((prev) => prev.map((l, i) => i === lectureIdx ? { ...l, tests: [...l.tests, { title: "Quiz", questions: [{ question: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" }] }] } : l));
  };

  const addQuestion = (lectureIdx: number, testIdx: number) => {
    setLectures((prev) => prev.map((l, li) => li === lectureIdx ? {
      ...l, tests: l.tests.map((t, ti) => ti === testIdx ? {
        ...t, questions: [...t.questions, { question: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" }]
      } : t)
    } : l));
  };

  const updateQuestion = (lectureIdx: number, testIdx: number, qIdx: number, updates: Partial<QuestionDraft>) => {
    setLectures((prev) => prev.map((l, li) => li === lectureIdx ? {
      ...l, tests: l.tests.map((t, ti) => ti === testIdx ? {
        ...t, questions: t.questions.map((q, qi) => qi === qIdx ? { ...q, ...updates } : q)
      } : t)
    } : l));
  };

  const handleSubmit = async () => {
    if (!title.trim() || !activeServerId) return;
    setLoading(true);
    try {
      // 1. Create course
      const res = await fetch(`${API_URL}/api/servers/${activeServerId}/courses`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), description: description.trim(), creatorId: currentUser.id }),
      });
      if (!res.ok) throw new Error("Failed to create course");
      const course = await res.json();

      // 2. Create lectures with videos and tests
      for (let i = 0; i < lectures.length; i++) {
        const lec = lectures[i];
        let videoUrl = null;

        // Upload video if exists
        if (lec.videoFile) {
          const formData = new FormData();
          formData.append("file", lec.videoFile, lec.videoFile.name);
          const uploadRes = await fetch(`${API_URL}/api/upload`, { method: "POST", body: formData });
          if (uploadRes.ok) {
            const uploadData = await uploadRes.json();
            videoUrl = uploadData.url;
          }
        }

        const lecRes = await fetch(`${API_URL}/api/courses/${course.id}/lectures`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ title: lec.title, description: lec.description, videoUrl, sortOrder: i }),
        });
        if (!lecRes.ok) continue;
        const lecData = await lecRes.json();

        // Create tests for this lecture
        for (const test of lec.tests) {
          await fetch(`${API_URL}/api/lectures/${lecData.id}/tests`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ title: test.title, questions: test.questions }),
          });
        }
      }

      await fetchCourses(activeServerId);
      onClose();
    } catch (err) {
      console.error("Failed to create course:", err);
    }
    setLoading(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50" onClick={onClose}>
      <div className="w-full max-w-lg max-h-[85vh] bg-card border border-border rounded-lg flex flex-col" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between p-4 border-b border-border shrink-0">
          <h2 className="text-sm font-semibold text-foreground">
            {step === "info" ? "Create Course" : "Add Lectures & Tests"}
          </h2>
          <button onClick={onClose} className="p-1 rounded-md text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
          {step === "info" ? (
            <>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Course Title</label>
                <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Introduction to..." className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all placeholder:text-muted-foreground" autoFocus />
              </div>
              <div>
                <label className="block text-[10px] font-semibold uppercase text-muted-foreground tracking-wider mb-1.5">Description</label>
                <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will learners gain..." rows={3} className="w-full bg-muted border border-border px-3 py-2 rounded-md text-sm focus:outline-none focus:border-foreground/30 focus:ring-1 focus:ring-ring/20 transition-all placeholder:text-muted-foreground resize-none" />
              </div>
            </>
          ) : (
            <>
              {lectures.map((lec, li) => (
                <div key={li} className="border border-border rounded-lg p-3 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-semibold uppercase text-muted-foreground">Lecture {li + 1}</span>
                    <button onClick={() => removeLecture(li)} className="p-1 rounded text-muted-foreground hover:text-destructive transition-colors"><Trash2 className="w-3 h-3" /></button>
                  </div>
                  <input type="text" value={lec.title} onChange={(e) => updateLecture(li, { title: e.target.value })} placeholder="Lecture title" className="w-full bg-muted border border-border px-3 py-1.5 rounded-md text-xs focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground" />
                  <textarea value={lec.description} onChange={(e) => updateLecture(li, { description: e.target.value })} placeholder="Description" rows={2} className="w-full bg-muted border border-border px-3 py-1.5 rounded-md text-xs focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground resize-none" />
                  <div>
                    <label className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium border border-dashed border-border text-muted-foreground hover:text-foreground hover:bg-accent cursor-pointer transition-colors">
                      <Upload className="w-3 h-3" />
                      {lec.videoFile ? lec.videoFile.name : "Upload Video"}
                      <input type="file" accept="video/*" className="hidden" onChange={(e) => updateLecture(li, { videoFile: e.target.files?.[0] || null })} />
                    </label>
                  </div>

                  {/* Tests */}
                  {lec.tests.map((test, ti) => (
                    <div key={ti} className="ml-3 border-l-2 border-border pl-3 space-y-2">
                      <span className="text-[10px] font-semibold uppercase text-muted-foreground">Test: {test.title}</span>
                      {test.questions.map((q, qi) => (
                        <div key={qi} className="space-y-1.5 bg-muted/50 rounded-md p-2">
                          <input type="text" value={q.question} onChange={(e) => updateQuestion(li, ti, qi, { question: e.target.value })} placeholder={`Question ${qi + 1}`} className="w-full bg-background border border-border px-2 py-1 rounded text-xs focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground" />
                          <div className="grid grid-cols-2 gap-1">
                            {q.options.map((opt, oi) => (
                              <div key={oi} className="flex items-center gap-1">
                                <input type="radio" name={`q-${li}-${ti}-${qi}`} checked={q.correctIndex === oi} onChange={() => updateQuestion(li, ti, qi, { correctIndex: oi })} className="shrink-0" />
                                <input type="text" value={opt} onChange={(e) => { const newOpts = [...q.options]; newOpts[oi] = e.target.value; updateQuestion(li, ti, qi, { options: newOpts }); }} placeholder={`Option ${oi + 1}`} className="flex-1 bg-background border border-border px-2 py-0.5 rounded text-[10px] focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground" />
                              </div>
                            ))}
                          </div>
                          <input type="text" value={q.explanation} onChange={(e) => updateQuestion(li, ti, qi, { explanation: e.target.value })} placeholder="Explanation for correct answer..." className="w-full bg-background border border-border px-2 py-1 rounded text-[10px] focus:outline-none focus:border-foreground/30 transition-all placeholder:text-muted-foreground" />
                        </div>
                      ))}
                      <button onClick={() => addQuestion(li, ti)} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"><Plus className="w-2.5 h-2.5" /> Add Question</button>
                    </div>
                  ))}
                  <button onClick={() => addTest(li)} className="text-[10px] text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"><Plus className="w-2.5 h-2.5" /> Add Test</button>
                </div>
              ))}
              <button onClick={addLecture} className="w-full py-2 rounded-md text-xs font-medium border border-dashed border-border text-muted-foreground hover:text-foreground hover:bg-accent flex items-center justify-center gap-1.5 transition-colors">
                <Plus className="w-3 h-3" /> Add Lecture
              </button>
            </>
          )}
        </div>

        <div className="flex gap-2 justify-end p-4 border-t border-border shrink-0">
          <button onClick={onClose} className="px-3 py-1.5 rounded-md text-xs font-medium border border-border text-muted-foreground hover:text-foreground hover:bg-accent transition-colors">Cancel</button>
          {step === "info" ? (
            <button onClick={() => setStep("lectures")} disabled={!title.trim()} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity">Next: Add Lectures</button>
          ) : (
            <button onClick={handleSubmit} disabled={loading} className="px-4 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 disabled:opacity-40 transition-opacity">{loading ? "Creating..." : "Create Course"}</button>
          )}
        </div>
      </div>
    </div>
  );
}
