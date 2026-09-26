"use client";

import { useAppStore, type Course } from "@/store/app-store";
import { BookOpen, Plus, ChevronRight, GraduationCap } from "lucide-react";
import { useState } from "react";
import { CreateCourseModal } from "./create-course-modal";
import { CourseDetail } from "./course-detail";

const API_URL = typeof window !== "undefined" && process.env.NEXT_PUBLIC_API_URL ? process.env.NEXT_PUBLIC_API_URL : "https://flub-api.anshbhardwaj-student.workers.dev";

export function CoursesTab() {
  const { courses, activeCourseId, setActiveCourseId, activeServerId, currentUser, fetchCourses } = useAppStore();

  useState(() => {
    if (activeServerId && courses.length === 0) {
      fetchCourses(activeServerId);
    }
  });
  const [showCreate, setShowCreate] = useState(false);

  if (activeCourseId) {
    return <CourseDetail onBack={() => setActiveCourseId(null)} />;
  }

  return (
    <div className="flex-1 flex flex-col bg-background h-full">
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0">
        <div className="flex items-center gap-2">
          <GraduationCap className="w-4 h-4 text-muted-foreground" />
          <span className="font-semibold text-sm text-foreground">Courses</span>
          <span className="text-[10px] text-muted-foreground bg-muted px-1.5 py-0.5 rounded">{courses.length}</span>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
        >
          <Plus className="w-3 h-3" /> New Course
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5 scrollbar-thin">
        {courses.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center py-16">
            <BookOpen className="w-10 h-10 text-muted-foreground/30 mb-3" />
            <h3 className="text-sm font-medium text-foreground mb-1">No courses yet</h3>
            <p className="text-xs text-muted-foreground max-w-xs mb-4">
              Create an interactive course with lectures, videos, and tests for your community.
            </p>
            <button
              onClick={() => setShowCreate(true)}
              className="px-4 py-2 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity"
            >
              Create First Course
            </button>
          </div>
        ) : (
          <div className="grid gap-3 max-w-3xl">
            {courses.map((course) => (
              <button
                key={course.id}
                onClick={() => setActiveCourseId(course.id)}
                className="w-full text-left p-4 rounded-lg border border-border hover:bg-accent/50 transition-colors group"
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-foreground group-hover:text-foreground/80 truncate">{course.title}</h3>
                    <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">{course.description || "No description"}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <span className="text-[10px] text-muted-foreground">{course.lectureCount || 0} lectures</span>
                      <span className="text-[10px] text-muted-foreground">Created {new Date(course.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                  <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-muted-foreground mt-1 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {showCreate && <CreateCourseModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
