import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { dayKey, type DayKey } from '@/lib/dates';
import { DATA_KEY, emptyData, loadData, saveData, type AppData, type Profile, type Reflection } from '@/lib/store';
import type { Task } from '@/lib/tasks';
import type { AssessmentResult } from '@/lib/assessment';
import type { Post } from '@/lib/posts';
import { clearMedia, deleteMedia } from '@/lib/media';

interface Ctx {
  data: AppData;
  storageOk: boolean;
  today: DayKey;
  upsertTask: (t: Task) => void;
  removeTask: (id: string) => void;
  restoreTasks: (ts: Task[]) => void;
  setTasks: (fn: (prev: Task[]) => Task[]) => void;
  saveReflection: (r: Reflection) => void;
  addAssessment: (a: AssessmentResult) => void;
  removeAssessment: (id: string) => void;
  upsertPost: (p: Post) => void;
  /** Removes the post; its media files are deleted unless `keepMedia` (used for undo). */
  removePost: (id: string, keepMedia?: boolean) => void;
  purgeMedia: (ids: string[]) => void;
  setProfile: (p: Partial<Profile>) => void;
  replaceAll: (d: AppData) => void;
  eraseAll: () => void;
}

const DataCtx = createContext<Ctx | null>(null);

export function useData(): Ctx {
  const c = useContext(DataCtx);
  if (!c) throw new Error('useData outside DataProvider');
  return c;
}

/** Re-renders when the local date changes (midnight, or after the device sleeps). */
function useToday(): DayKey {
  const [today, setToday] = useState(dayKey);
  useEffect(() => {
    const check = () => setToday((prev) => (prev === dayKey() ? prev : dayKey()));
    const id = window.setInterval(check, 60_000);
    document.addEventListener('visibilitychange', check);
    window.addEventListener('focus', check);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', check);
      window.removeEventListener('focus', check);
    };
  }, []);
  return today;
}

export function DataProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(loadData, []);
  const [data, setData] = useState<AppData>(initial.data);
  const [storageOk, setStorageOk] = useState(initial.storageOk);
  const today = useToday();
  const skipSave = useRef(!initial.migrated);

  useEffect(() => {
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    setStorageOk(saveData(data));
  }, [data]);

  // Keep tabs in sync.
  useEffect(() => {
    const onStorage = (e: StorageEvent) => {
      if (e.key === null || e.key === DATA_KEY) {
        skipSave.current = true;
        setData(loadData().data);
      }
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const setTasks = useCallback((fn: (prev: Task[]) => Task[]) => setData((d) => ({ ...d, tasks: fn(d.tasks) })), []);

  const value = useMemo<Ctx>(
    () => ({
      data,
      storageOk,
      today,
      setTasks,
      upsertTask: (t) => setTasks((prev) => (prev.some((p) => p.id === t.id) ? prev.map((p) => (p.id === t.id ? t : p)) : [t, ...prev])),
      removeTask: (id) => setTasks((prev) => prev.filter((p) => p.id !== id)),
      restoreTasks: (ts) => setTasks((prev) => [...ts.filter((t) => !prev.some((p) => p.id === t.id)), ...prev]),
      saveReflection: (r) => setData((d) => ({ ...d, reflections: { ...d.reflections, [r.date]: r } })),
      addAssessment: (a) => setData((d) => ({ ...d, assessments: [...d.assessments.filter((x) => x.id !== a.id), a].sort((x, y) => (x.takenAt < y.takenAt ? -1 : 1)) })),
      removeAssessment: (id) => setData((d) => ({ ...d, assessments: d.assessments.filter((a) => a.id !== id) })),
      upsertPost: (p) => setData((d) => ({ ...d, posts: d.posts.some((x) => x.id === p.id) ? d.posts.map((x) => (x.id === p.id ? p : x)) : [p, ...d.posts] })),
      removePost: (id, keepMedia) =>
        setData((d) => {
          const gone = d.posts.find((p) => p.id === id);
          if (gone && !keepMedia) for (const m of gone.media) void deleteMedia(m.id).catch(() => {});
          return { ...d, posts: d.posts.filter((p) => p.id !== id) };
        }),
      purgeMedia: (ids) => {
        for (const id of ids) void deleteMedia(id).catch(() => {});
      },
      setProfile: (p) => setData((d) => ({ ...d, profile: { ...d.profile, ...p } })),
      replaceAll: (next) => setData(next),
      eraseAll: () => {
        void clearMedia().catch(() => {});
        setData({ ...emptyData(), profile: { name: '', onboarded: true } });
      },
    }),
    [data, storageOk, today, setTasks],
  );

  return <DataCtx.Provider value={value}>{children}</DataCtx.Provider>;
}
