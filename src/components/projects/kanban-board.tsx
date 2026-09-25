"use client";

import { useAppStore, KanbanTask } from "@/store/app-store";
import { useEffect, useState } from "react";
import { Plus, GripVertical, Trash2, ListTodo } from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const COLUMNS: { id: KanbanTask["status"], title: string, color: string }[] = [
  { id: "todo", title: "To Do", color: "bg-zinc-800 text-zinc-100" },
  { id: "in_progress", title: "In Progress", color: "bg-zinc-800 text-zinc-100" },
  { id: "review", title: "In Review", color: "bg-zinc-800 text-zinc-100" },
  { id: "done", title: "Done", color: "bg-emerald-900 text-emerald-100" }
];

export function KanbanBoard() {
  const { activeServerId, kanbanTasks, fetchKanbanTasks, createKanbanTask, updateKanbanTaskStatus, deleteKanbanTask } = useAppStore();
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  useEffect(() => {
    if (activeServerId) {
      fetchKanbanTasks(activeServerId);
    }
  }, [activeServerId, fetchKanbanTasks]);

  if (!activeServerId) return null;

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createKanbanTask(activeServerId, newTaskTitle.trim(), "");
    setNewTaskTitle("");
    setIsAdding(false);
  };

  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    e.dataTransfer.setData("taskId", taskId);
  };

  const handleDrop = async (e: React.DragEvent, status: KanbanTask["status"]) => {
    e.preventDefault();
    const taskId = e.dataTransfer.getData("taskId");
    if (taskId) {
      await updateKanbanTaskStatus(taskId, status);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <div className="flex flex-col flex-1 bg-[#050505] h-full min-w-0">
      {/* Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-5 shrink-0 bg-background z-10">
        <div className="flex items-center gap-2.5">
          <div className="w-6 h-6 rounded-md bg-muted flex items-center justify-center shrink-0">
            <ListTodo className="w-3.5 h-3.5 text-muted-foreground" />
          </div>
          <div>
            <h2 className="font-semibold text-sm text-foreground">Project Tracker</h2>
            <p className="text-[10px] text-muted-foreground">Kanban Board</p>
          </div>
        </div>
        <button onClick={() => setIsAdding(true)} className="flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium bg-foreground text-background hover:opacity-90 transition-opacity">
          <Plus className="w-3 h-3" /> New Task
        </button>
      </div>

      <ScrollArea className="flex-1">
        <div className="p-6 h-full min-h-[calc(100vh-3.5rem)] flex items-start gap-6 overflow-x-auto">
          {COLUMNS.map(col => {
            const columnTasks = kanbanTasks.filter(t => (!t.server_id || t.server_id === activeServerId) && t.status === col.id);
            return (
              <div 
                key={col.id} 
                className="flex-shrink-0 w-80 bg-background border border-border rounded-xl flex flex-col max-h-full"
                onDrop={(e) => handleDrop(e, col.id)}
                onDragOver={handleDragOver}
              >
                <div className="p-4 flex items-center justify-between border-b border-border">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-sm">{col.title}</h3>
                    <span className="px-2 py-0.5 rounded-full bg-muted text-xs font-medium text-muted-foreground">{columnTasks.length}</span>
                  </div>
                </div>

                <div className="p-3 flex-1 overflow-y-auto space-y-3 min-h-[150px]">
                  {col.id === "todo" && isAdding && (
                    <div className="bg-card border border-border rounded-lg p-3 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                      <form onSubmit={handleCreate}>
                        <input 
                          type="text"
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                          placeholder="Task title..."
                          className="w-full bg-transparent text-sm focus:outline-none placeholder:text-muted-foreground mb-3"
                          autoFocus
                        />
                        <div className="flex gap-2 justify-end">
                          <button type="button" onClick={() => setIsAdding(false)} className="px-2 py-1 text-xs text-muted-foreground hover:text-foreground">Cancel</button>
                          <button type="submit" disabled={!newTaskTitle.trim()} className="px-3 py-1 bg-foreground text-background text-xs font-semibold rounded disabled:opacity-50">Add</button>
                        </div>
                      </form>
                    </div>
                  )}

                  {columnTasks.map(task => (
                    <div 
                      key={task.id}
                      draggable
                      onDragStart={(e) => handleDragStart(e, task.id)}
                      className="bg-card border border-border rounded-lg p-3 shadow-sm cursor-grab active:cursor-grabbing hover:border-foreground/30 transition-colors group relative"
                    >
                      <div className="absolute top-3 left-2 opacity-0 group-hover:opacity-50 transition-opacity">
                        <GripVertical className="w-3.5 h-3.5" />
                      </div>
                      <div className="pl-4">
                        <h4 className="text-sm font-medium mb-2">{task.title}</h4>
                        {task.description && <p className="text-xs text-muted-foreground line-clamp-2">{task.description}</p>}
                      </div>
                      <button 
                        onClick={() => deleteKanbanTask(task.id)}
                        className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-red-500 transition-all p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  );
}
