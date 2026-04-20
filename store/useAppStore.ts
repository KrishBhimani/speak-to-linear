import { create } from 'zustand';
import type { LinearProject, ParsedTask, CreatedIssue, AppStatus } from '../types';

interface AppState {
  projects: LinearProject[];
  todoStateId: string | null;
  parsedTasks: ParsedTask[];
  createdIssues: CreatedIssue[];
  status: AppStatus;
  error: string | null;
  setProjects: (projects: LinearProject[]) => void;
  setTodoStateId: (id: string | null) => void;
  setParsedTasks: (tasks: ParsedTask[]) => void;
  updateTask: (id: string, patch: Partial<Omit<ParsedTask, 'id'>>) => void;
  deleteTask: (id: string) => void;
  setCreatedIssues: (issues: CreatedIssue[]) => void;
  setStatus: (status: AppStatus) => void;
  setError: (error: string | null) => void;
  reset: () => void;
}

const initial = {
  projects: [] as LinearProject[],
  todoStateId: null as string | null,
  parsedTasks: [] as ParsedTask[],
  createdIssues: [] as CreatedIssue[],
  status: 'idle' as AppStatus,
  error: null as string | null,
};

export const useAppStore = create<AppState>((set) => ({
  ...initial,
  setProjects: (projects) => set({ projects }),
  setTodoStateId: (todoStateId) => set({ todoStateId }),
  setParsedTasks: (parsedTasks) => set({ parsedTasks }),
  updateTask: (id, patch) =>
    set((s) => ({ parsedTasks: s.parsedTasks.map((t) => (t.id === id ? { ...t, ...patch } : t)) })),
  deleteTask: (id) =>
    set((s) => ({ parsedTasks: s.parsedTasks.filter((t) => t.id !== id) })),
  setCreatedIssues: (createdIssues) => set({ createdIssues }),
  setStatus: (status) => set({ status }),
  setError: (error) => set({ error }),
  reset: () =>
    set({ parsedTasks: [], createdIssues: [], status: 'idle', error: null }),
}));
