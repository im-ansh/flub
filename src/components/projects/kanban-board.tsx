"use client";

import { useAppStore, KanbanTask } from "@/store/app-store";
import { useEffect, useState } from "react";
import { 
  Plus, 
  GripVertical, 
  Trash2, 
  ListTodo, 
  ArrowRight, 
  ArrowLeft, 
  CheckCircle2, 
  Clock, 
  Circle, 
  ChevronDown, 
  Layers, 
  Sparkles,
  X
} from "lucide-react";
import { ScrollArea } from "@/components/ui/scroll-area";

const COLUMNS: { id: KanbanTask["status"], title: string, icon: any, color: string, badgeBg: string }[] = [
  { id: "todo", title: "To Do", icon: Circle, color: "text-zinc-400", badgeBg: "bg-zinc-800 text-zinc-300" },
  { id: "in_progress", title: "In Progress", icon: Clock, color: "text-amber-400", badgeBg: "bg-amber-500/10 text-amber-400 border border-amber-500/20" },
  { id: "review", title: "In Review", icon: Layers, color: "text-sky-400", badgeBg: "bg-sky-500/10 text-sky-400 border border-sky-500/20" },
  { id: "done", title: "Done", icon: CheckCircle2, color: "text-emerald-400", badgeBg: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" }
];

export function KanbanBoard() {
  const { 
    activeServerId, 
    servers, 
    currentUser, 
    kanbanTasks, 
    fetchKanbanTasks, 
    createKanbanTask, 
    updateKanbanTaskStatus, 
    deleteKanbanTask,
    setActiveServer
  } = useAppStore();

  // Selected board scope: defaults to activeServerId, or first server, or personal
  const [selectedBoardId, setSelectedBoardId] = useState<string>(() => {
    return activeServerId || (servers[0]?.id) || (currentUser?.id || "personal");
  });

  const [activeAddingColumn, setActiveAddingColumn] = useState<KanbanTask["status"] | null>(null);
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskDescription, setNewTaskDescription] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalStatus, setModalStatus] = useState<KanbanTask["status"]>("todo");

  const [dragOverColumn, setDragOverColumn] = useState<string | null>(null);
  const [draggedTaskId, setDraggedTaskId] = useState<string | null>(null);

  // Sync board ID when activeServerId changes
  useEffect(() => {
    if (activeServerId && activeServerId !== selectedBoardId) {
      setSelectedBoardId(activeServerId);
    }
  }, [activeServerId]);

  // Fetch tasks when board ID changes
  useEffect(() => {
    if (selectedBoardId) {
      fetchKanbanTasks(selectedBoardId);
    }
  }, [selectedBoardId, fetchKanbanTasks]);

  const currentServer = servers.find(s => s.id === selectedBoardId);
  const boardTitle = currentServer ? currentServer.name : "Personal Workspace";

  const handleCreateInline = async (e: React.FormEvent, status: KanbanTask["status"]) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createKanbanTask(selectedBoardId, newTaskTitle.trim(), "", status);
    setNewTaskTitle("");
    setActiveAddingColumn(null);
  };

  const handleCreateModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    await createKanbanTask(selectedBoardId, newTaskTitle.trim(), newTaskDescription.trim(), modalStatus);
    setNewTaskTitle("");
    setNewTaskDescription("");
    setIsModalOpen(false);
  };

  // Drag and Drop handlers
  const handleDragStart = (e: React.DragEvent, taskId: string) => {
    setDraggedTaskId(taskId);
    e.dataTransfer.setData("text/plain", taskId);
    e.dataTransfer.setData("taskId", taskId);
    e.dataTransfer.effectAllowed = "move";
  };

  const handleDragOver = (e: React.DragEvent, colId: string) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    if (dragOverColumn !== colId) {
      setDragOverColumn(colId);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOverColumn(null);
  };

  const handleDrop = async (e: React.DragEvent, status: KanbanTask["status"]) => {
    e.preventDefault();
    setDragOverColumn(null);
    const taskId = e.dataTransfer.getData("text/plain") || e.dataTransfer.getData("taskId") || draggedTaskId;
    setDraggedTaskId(null);
    if (taskId) {
      await updateKanbanTaskStatus(taskId, status);
    }
  };

  const getAdjacentStatus = (current: KanbanTask["status"], direction: "next" | "prev"): KanbanTask["status"] | null => {
    const order: KanbanTask["status"][] = ["todo", "in_progress", "review", "done"];
    const idx = order.indexOf(current);
    if (direction === "next" && idx < order.length - 1) return order[idx + 1];
    if (direction === "prev" && idx > 0) return order[idx - 1];
    return null;
  };

  return (
    <div className="flex flex-col flex-1 bg-background h-full min-w-0 select-none">
      {/* Top Header */}
      <div className="h-14 border-b border-border flex items-center justify-between px-6 shrink-0 bg-card/60 backdrop-blur z-10">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-emerald-400 shrink-0 shadow-inner">
            <ListTodo className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-bold text-sm text-foreground tracking-tight">Project Tracker</h2>
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Kanban
              </span>
            </div>
            <p className="text-[11px] text-muted-foreground">Manage issues, sprints, and task progress.</p>
          </div>

          {/* Board Selector */}
          <div className="ml-4 flex items-center gap-2">
            <div className="relative">
              <select
                value={selectedBoardId}
                onChange={(e) => {
                  const newId = e.target.value;
                  setSelectedBoardId(newId);
                  if (servers.some(s => s.id === newId)) {
                    setActiveServer(newId);
                  }
                }}
                className="appearance-none bg-zinc-900 border border-zinc-800 rounded-lg px-3 py-1.5 pr-8 text-xs font-medium text-zinc-200 focus:outline-none focus:border-zinc-700 cursor-pointer"
              >
                {servers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
                <option value={currentUser?.id || "personal"}>Personal Workspace</option>
              </select>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>
        </div>

        {/* New Task Button */}
        <div className="flex items-center gap-2">
          <button 
            onClick={() => {
              setModalStatus("todo");
              setIsModalOpen(true);
            }} 
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white transition-all shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> 
            <span>New Task</span>
          </button>
        </div>
      </div>

      {/* Main Board View */}
      <ScrollArea className="flex-1">
        <div className="p-6 h-full min-h-[calc(100vh-3.5rem)] flex items-start gap-5 overflow-x-auto">
          {COLUMNS.map(col => {
            const ColumnIcon = col.icon;
            const columnTasks = kanbanTasks.filter(t => 
              (!t.server_id || t.server_id === selectedBoardId) && t.status === col.id
            );
            const isDraggingOver = dragOverColumn === col.id;

            return (
              <div 
                key={col.id} 
                className={`flex-shrink-0 w-80 bg-zinc-950/70 border rounded-2xl flex flex-col max-h-full transition-all ${
                  isDraggingOver 
                    ? "border-emerald-500/80 bg-emerald-950/15 shadow-[0_0_20px_rgba(16,185,129,0.15)] ring-1 ring-emerald-500/50" 
                    : "border-zinc-800/80 hover:border-zinc-750"
                }`}
                onDragOver={(e) => handleDragOver(e, col.id)}
                onDragLeave={handleDragLeave}
                onDrop={(e) => handleDrop(e, col.id)}
              >
                {/* Column Header */}
                <div className="p-4 border-b border-zinc-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ColumnIcon className={`w-4 h-4 ${col.color}`} />
                    <h3 className="font-semibold text-xs text-zinc-100 tracking-wide uppercase">{col.title}</h3>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${col.badgeBg}`}>
                      {columnTasks.length}
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      setActiveAddingColumn(activeAddingColumn === col.id ? null : col.id);
                      setNewTaskTitle("");
                    }}
                    className="p-1 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800/60 rounded-md transition-colors"
                    title={`Add task to ${col.title}`}
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                {/* Column Tasks List */}
                <div className="p-3 flex-1 overflow-y-auto space-y-2.5 min-h-[160px]">
                  {/* Inline Task Form */}
                  {activeAddingColumn === col.id && (
                    <div className="bg-zinc-900 border border-zinc-700/80 rounded-xl p-3 shadow-md animate-in fade-in zoom-in-95 duration-150">
                      <form onSubmit={(e) => handleCreateInline(e, col.id)}>
                        <input 
                          type="text"
                          value={newTaskTitle}
                          onChange={e => setNewTaskTitle(e.target.value)}
                          placeholder="What needs to be done?..."
                          className="w-full bg-transparent text-xs text-zinc-100 focus:outline-none placeholder:text-zinc-500 mb-2.5"
                          autoFocus
                        />
                        <div className="flex items-center justify-end gap-1.5">
                          <button 
                            type="button" 
                            onClick={() => setActiveAddingColumn(null)} 
                            className="px-2.5 py-1 text-xs text-zinc-400 hover:text-zinc-200 transition-colors"
                          >
                            Cancel
                          </button>
                          <button 
                            type="submit" 
                            disabled={!newTaskTitle.trim()} 
                            className="px-3 py-1 bg-emerald-500 hover:bg-emerald-600 text-white text-xs font-semibold rounded-lg disabled:opacity-40 transition-all shadow-xs"
                          >
                            Add Task
                          </button>
                        </div>
                      </form>
                    </div>
                  )}

                  {columnTasks.length === 0 && activeAddingColumn !== col.id && (
                    <div className="h-28 flex flex-col items-center justify-center text-center p-4 border border-dashed border-zinc-800/60 rounded-xl">
                      <p className="text-[11px] text-zinc-500">No tasks in {col.title.toLowerCase()}</p>
                      <button
                        onClick={() => setActiveAddingColumn(col.id)}
                        className="text-[11px] text-emerald-400 hover:underline mt-1 font-medium"
                      >
                        + Add a task
                      </button>
                    </div>
                  )}

                  {columnTasks.map(task => {
                    const prevStatus = getAdjacentStatus(col.id, "prev");
                    const nextStatus = getAdjacentStatus(col.id, "next");

                    return (
                      <div 
                        key={task.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, task.id)}
                        className={`bg-zinc-900/90 border border-zinc-800 rounded-xl p-3.5 shadow-sm cursor-grab active:cursor-grabbing hover:border-zinc-700 hover:shadow-md transition-all group relative ${
                          draggedTaskId === task.id ? "opacity-40" : ""
                        }`}
                      >
                        <div className="flex items-start gap-2">
                          <div className="opacity-0 group-hover:opacity-60 transition-opacity mt-0.5 text-zinc-500 cursor-grab">
                            <GripVertical className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex-1 min-w-0 pr-6">
                            <h4 className="text-xs font-semibold text-zinc-100 leading-snug break-words">
                              {task.title}
                            </h4>
                            {task.description && (
                              <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed line-clamp-2">
                                {task.description}
                              </p>
                            )}
                          </div>
                        </div>

                        {/* Top Right Delete Button */}
                        <button 
                          onClick={() => deleteKanbanTask(task.id)}
                          className="absolute top-2.5 right-2.5 opacity-0 group-hover:opacity-100 text-zinc-500 hover:text-red-400 transition-all p-1 rounded-md hover:bg-zinc-800"
                          title="Delete task"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>

                        {/* Bottom Card Controls: Move Left/Right */}
                        <div className="mt-3 pt-2 border-t border-zinc-800/60 flex items-center justify-between text-[10px] text-zinc-400">
                          <span className="font-mono text-[9px] text-zinc-500">
                            {task.created_at ? new Date(task.created_at).toLocaleDateString([], { month: "short", day: "numeric" }) : "Today"}
                          </span>

                          <div className="flex items-center gap-1">
                            {prevStatus && (
                              <button
                                onClick={() => updateKanbanTaskStatus(task.id, prevStatus)}
                                className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                                title={`Move to ${prevStatus.replace("_", " ")}`}
                              >
                                <ArrowLeft className="w-3 h-3" />
                              </button>
                            )}
                            {nextStatus && (
                              <button
                                onClick={() => updateKanbanTaskStatus(task.id, nextStatus)}
                                className="p-1 rounded bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors"
                                title={`Move to ${nextStatus.replace("_", " ")}`}
                              >
                                <ArrowRight className="w-3 h-3" />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}

                  {/* Add task button at bottom of column */}
                  {activeAddingColumn !== col.id && (
                    <button
                      onClick={() => setActiveAddingColumn(col.id)}
                      className="w-full py-2 border border-dashed border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/50 rounded-xl text-xs text-zinc-400 hover:text-zinc-200 transition-all flex items-center justify-center gap-1.5"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add task</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </ScrollArea>

      {/* New Task Modal */}
      {isModalOpen && (
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-150"
          onClick={() => setIsModalOpen(false)}
        >
          <div 
            className="w-full max-w-md bg-zinc-950 border border-zinc-800 rounded-2xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800/80">
              <div className="flex items-center gap-2">
                <ListTodo className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm text-zinc-100">Create New Task</h3>
              </div>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="p-1.5 text-zinc-400 hover:text-zinc-100 rounded-lg"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateModal} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Task Title *</label>
                <input
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g. Design Landing Page, Fix Auth Flow..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/80 placeholder:text-zinc-500"
                  autoFocus
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Description (optional)</label>
                <textarea
                  value={newTaskDescription}
                  onChange={(e) => setNewTaskDescription(e.target.value)}
                  placeholder="Add details, checklists, or notes..."
                  className="w-full bg-zinc-900 border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-zinc-100 focus:outline-none focus:border-emerald-500/80 placeholder:text-zinc-500 resize-none min-h-[80px]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">Initial Status</label>
                <div className="grid grid-cols-2 gap-2">
                  {COLUMNS.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => setModalStatus(c.id)}
                      className={`p-2.5 rounded-xl border text-xs font-semibold flex items-center gap-2 transition-all ${
                        modalStatus === c.id
                          ? "bg-zinc-800 border-emerald-500/80 text-emerald-400 shadow-sm"
                          : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      <c.icon className="w-3.5 h-3.5" />
                      <span>{c.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!newTaskTitle.trim()}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 hover:bg-emerald-600 text-white disabled:opacity-40 transition-all shadow-sm"
                >
                  Create Task
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
