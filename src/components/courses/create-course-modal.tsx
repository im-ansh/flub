"use client";

import { useAppStore } from "@/store/app-store";
import { useState } from "react";
import { X, Plus, Trash2, Upload, GripVertical, Settings, PlayCircle, FileText, CheckCircle2, ChevronRight, Video, Link as LinkIcon, HelpCircle } from "lucide-react";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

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
  const [title, setTitle] = useState("Untitled Course");
  const [description, setDescription] = useState("");
  const [lectures, setLectures] = useState<LectureDraft[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<"info" | "curriculum" | "assessments" | "publishing">("info");
  
  // Expanded fields
  const [subtitle, setSubtitle] = useState("");
  const [category, setCategory] = useState("Technology");
  const [level, setLevel] = useState("Beginner");

  const addLecture = () => {
    setLectures((prev) => [...prev, { title: "New Lecture", description: "", videoFile: null, tests: [] }]);
  };

  const updateLecture = (idx: number, updates: Partial<LectureDraft>) => {
    setLectures((prev) => prev.map((l, i) => i === idx ? { ...l, ...updates } : l));
  };

  const removeLecture = (idx: number) => {
    setLectures((prev) => prev.filter((_, i) => i !== idx));
  };

  const addTest = (lectureIdx: number) => {
    setLectures((prev) => prev.map((l, i) => i === lectureIdx ? { ...l, tests: [...l.tests, { title: "Module Quiz", questions: [{ question: "", options: ["", "", "", ""], correctIndex: 0, explanation: "" }] }] } : l));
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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm p-4 md:p-12">
      <div className="w-full max-w-7xl h-full max-h-[90vh] bg-card border border-border rounded-xl shadow-2xl flex flex-col overflow-hidden animate-fade-in">
        
        {/* macOS-style Window Titlebar */}
        <div className="h-14 border-b border-border flex items-center justify-between px-4 bg-muted/30 shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <button onClick={onClose} className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-600 flex items-center justify-center group">
                <X className="w-2 h-2 opacity-0 group-hover:opacity-100 text-black" />
              </button>
              <div className="w-3 h-3 rounded-full bg-yellow-500 border border-yellow-600/20" />
              <div className="w-3 h-3 rounded-full bg-green-500 border border-green-600/20" />
            </div>
            
            <div className="w-px h-4 bg-border mx-2" />
            
            <div className="flex items-center gap-2">
              <input 
                type="text" 
                value={title} 
                onChange={e => setTitle(e.target.value)}
                className="bg-transparent border-none focus:outline-none focus:ring-1 focus:ring-border rounded px-2 py-1 text-sm font-semibold text-foreground w-64 truncate"
              />
              <span className="text-[10px] uppercase font-bold tracking-wider text-muted-foreground bg-muted px-2 py-1 rounded-sm border border-border/50">Draft • Auto-saved</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button className="text-xs font-semibold text-muted-foreground hover:text-foreground flex items-center gap-1.5 transition-colors">
              <PlayCircle className="w-4 h-4" /> Preview
            </button>
            <button 
              onClick={handleSubmit} 
              disabled={loading}
              className="px-4 py-1.5 rounded-md text-xs font-bold bg-foreground text-background hover:opacity-90 disabled:opacity-50 transition-opacity"
            >
              {loading ? "Publishing..." : "Save & Publish Course"}
            </button>
          </div>
        </div>

        <div className="flex flex-1 overflow-hidden">
          {/* Feature Workspace Sidebar */}
          <div className="w-64 border-r border-border bg-muted/10 p-4 shrink-0 overflow-y-auto hidden md:block">
            <h3 className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground mb-4 pl-2">Course Studio</h3>
            
            <nav className="space-y-1">
              <button 
                onClick={() => setActiveTab("info")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "info" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
              >
                <Settings className="w-4 h-4" /> Course Information
              </button>
              <button 
                onClick={() => setActiveTab("curriculum")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "curriculum" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
              >
                <FileText className="w-4 h-4" /> Curriculum & Modules
              </button>
              <button 
                onClick={() => setActiveTab("assessments")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "assessments" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
              >
                <CheckCircle2 className="w-4 h-4" /> Assessments & Quiz
              </button>
              <button 
                onClick={() => setActiveTab("publishing")}
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${activeTab === "publishing" ? "bg-muted text-foreground" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"}`}
              >
                <LinkIcon className="w-4 h-4" /> Publishing & Access
              </button>
            </nav>
          </div>

          {/* Main Canvas (Notion-style editor) */}
          <div className="flex-1 overflow-y-auto p-8 lg:p-12 bg-background">
            <div className="max-w-3xl mx-auto">
              
              {activeTab === "info" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Course Information</h1>
                    <p className="text-muted-foreground text-sm">Define the core identity and goals of your course.</p>
                  </div>
                  
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5">Course Title</label>
                      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Advanced Rust Programming" className="w-full bg-transparent border-b border-border py-2 text-xl font-medium focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5">Subtitle (Optional)</label>
                      <input type="text" value={subtitle} onChange={(e) => setSubtitle(e.target.value)} placeholder="A brief one-sentence description..." className="w-full bg-transparent border-b border-border py-2 text-sm focus:outline-none focus:border-foreground transition-colors placeholder:text-muted-foreground/50" />
                    </div>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Category</label>
                        <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-muted border border-border px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all">
                          <option>Technology</option>
                          <option>Design</option>
                          <option>Business</option>
                          <option>Science</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Level</label>
                        <select value={level} onChange={e => setLevel(e.target.value)} className="w-full bg-muted border border-border px-3 py-2.5 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-foreground transition-all">
                          <option>Beginner</option>
                          <option>Intermediate</option>
                          <option>Advanced</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-foreground mb-1.5">Full Description</label>
                      <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="What will learners gain from this course?" rows={5} className="w-full bg-muted/50 border border-border px-4 py-3 rounded-xl text-sm focus:outline-none focus:border-foreground/50 transition-all placeholder:text-muted-foreground resize-none leading-relaxed" />
                    </div>
                  </div>
                </div>
              )}

              {activeTab === "curriculum" && (
                <div className="space-y-8 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <div>
                      <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Curriculum</h1>
                      <p className="text-muted-foreground text-sm">Structure your modules and upload video content.</p>
                    </div>
                    <button onClick={addLecture} className="px-4 py-2 rounded-lg text-xs font-semibold bg-foreground text-background flex items-center gap-2 hover:opacity-90 transition-opacity">
                      <Plus className="w-4 h-4" /> Add Module
                    </button>
                  </div>

                  <div className="space-y-4">
                    {lectures.map((lec, li) => (
                      <div key={li} className="group bg-card border border-border hover:border-border/80 rounded-xl overflow-hidden transition-all shadow-sm">
                        <div className="flex items-center gap-3 p-4 border-b border-border/50 bg-muted/30">
                          <GripVertical className="w-4 h-4 text-muted-foreground cursor-grab" />
                          <span className="text-xs font-bold text-muted-foreground w-6">{(li + 1).toString().padStart(2, '0')}</span>
                          <input type="text" value={lec.title} onChange={(e) => updateLecture(li, { title: e.target.value })} className="flex-1 bg-transparent border-none font-semibold text-foreground focus:outline-none focus:ring-0" placeholder="Module Title" />
                          <button onClick={() => removeLecture(li)} className="p-1.5 rounded-md text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors opacity-0 group-hover:opacity-100">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <div className="p-4 space-y-4">
                          <textarea value={lec.description} onChange={(e) => updateLecture(li, { description: e.target.value })} placeholder="What will be covered in this module?" rows={2} className="w-full bg-transparent border-b border-border py-2 text-sm focus:outline-none focus:border-foreground transition-all placeholder:text-muted-foreground/50 resize-none" />
                          
                          <div className="flex items-center gap-4">
                            <label className="flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs font-medium border border-border text-foreground hover:bg-muted cursor-pointer transition-colors">
                              <Video className="w-4 h-4 text-muted-foreground" />
                              {lec.videoFile ? lec.videoFile.name : "Upload Video Lesson"}
                              <input type="file" accept="video/*" className="hidden" onChange={(e) => updateLecture(li, { videoFile: e.target.files?.[0] || null })} />
                            </label>
                            {lec.videoFile && (
                              <span className="text-xs text-green-500 flex items-center gap-1">
                                <CheckCircle2 className="w-3 h-3" /> Ready for upload
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {lectures.length === 0 && (
                      <div className="text-center py-12 border border-dashed border-border rounded-xl">
                        <FileText className="w-8 h-8 text-muted-foreground/30 mx-auto mb-3" />
                        <p className="text-sm text-muted-foreground">No modules yet. Start building your curriculum.</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "assessments" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Quiz Studio</h1>
                    <p className="text-muted-foreground text-sm">Create interactive assessments for each module.</p>
                  </div>

                  <div className="space-y-8">
                    {lectures.map((lec, li) => (
                      <div key={li} className="space-y-4">
                        <h3 className="text-sm font-semibold text-foreground flex items-center gap-2">
                          <span className="text-muted-foreground">{li + 1}.</span> {lec.title || "Untitled Module"}
                        </h3>
                        
                        {lec.tests.map((test, ti) => (
                          <div key={ti} className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                            <div className="bg-muted/50 px-4 py-3 border-b border-border flex items-center justify-between">
                              <input type="text" value={test.title} onChange={e => {
                                const newTests = [...lec.tests];
                                newTests[ti].title = e.target.value;
                                updateLecture(li, { tests: newTests });
                              }} className="bg-transparent border-none font-semibold text-sm focus:outline-none" />
                            </div>
                            
                            <div className="p-4 space-y-6">
                              {test.questions.map((q, qi) => (
                                <div key={qi} className="space-y-4 pl-4 border-l-2 border-border/50">
                                  <div className="flex items-start gap-3">
                                    <span className="text-xs font-bold text-muted-foreground mt-1.5">Q{qi + 1}.</span>
                                    <input type="text" value={q.question} onChange={(e) => updateQuestion(li, ti, qi, { question: e.target.value })} placeholder="Type your question here..." className="flex-1 bg-transparent border-b border-border py-1 text-sm font-medium focus:outline-none focus:border-foreground" />
                                  </div>
                                  
                                  <div className="pl-7 grid grid-cols-1 gap-2">
                                    {q.options.map((opt, oi) => (
                                      <div key={oi} className={`flex items-center gap-3 p-2 rounded-lg border ${q.correctIndex === oi ? 'border-foreground/50 bg-muted/50' : 'border-transparent hover:bg-muted/30'}`}>
                                        <input type="radio" name={`q-${li}-${ti}-${qi}`} checked={q.correctIndex === oi} onChange={() => updateQuestion(li, ti, qi, { correctIndex: oi })} className="w-3.5 h-3.5" />
                                        <input type="text" value={opt} onChange={(e) => { const newOpts = [...q.options]; newOpts[oi] = e.target.value; updateQuestion(li, ti, qi, { options: newOpts }); }} placeholder={`Option ${oi + 1}`} className="flex-1 bg-transparent border-none text-sm focus:outline-none" />
                                      </div>
                                    ))}
                                  </div>
                                  
                                  <div className="pl-7">
                                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1.5">
                                      <HelpCircle className="w-3 h-3" /> Explanation (shown after answering)
                                    </div>
                                    <input type="text" value={q.explanation} onChange={(e) => updateQuestion(li, ti, qi, { explanation: e.target.value })} placeholder="Explain why the answer is correct..." className="w-full bg-muted/30 border border-border px-3 py-2 rounded-lg text-xs focus:outline-none focus:border-foreground/50" />
                                  </div>
                                </div>
                              ))}
                              
                              <button onClick={() => addQuestion(li, ti)} className="ml-7 text-xs font-semibold text-foreground hover:underline flex items-center gap-1">
                                <Plus className="w-3 h-3" /> Add Question
                              </button>
                            </div>
                          </div>
                        ))}
                        
                        <button onClick={() => addTest(li)} className="text-xs font-medium text-muted-foreground hover:text-foreground flex items-center gap-1.5 p-2 rounded-md hover:bg-muted transition-colors">
                          <Plus className="w-3 h-3" /> Add Assessment for Module {li + 1}
                        </button>
                      </div>
                    ))}
                    
                    {lectures.length === 0 && (
                      <p className="text-sm text-muted-foreground py-4">Add modules in the Curriculum tab first to create assessments.</p>
                    )}
                  </div>
                </div>
              )}

              {activeTab === "publishing" && (
                <div className="space-y-8 animate-fade-in">
                  <div>
                    <h1 className="text-3xl font-bold tracking-tight text-foreground mb-2">Publishing & Access</h1>
                    <p className="text-muted-foreground text-sm">Configure how learners will interact with your course.</p>
                  </div>

                  <div className="space-y-6">
                    <div className="p-5 border border-border rounded-xl bg-card">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-sm">Visibility</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-500/10 text-emerald-500">Public</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Currently this course will be visible to everyone in the server.</p>
                    </div>

                    <div className="p-5 border border-border rounded-xl bg-card opacity-50 cursor-not-allowed">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-sm">Certificates</h3>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-muted text-muted-foreground">Coming Soon</span>
                      </div>
                      <p className="text-xs text-muted-foreground">Automatically award completion certificates.</p>
                    </div>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
