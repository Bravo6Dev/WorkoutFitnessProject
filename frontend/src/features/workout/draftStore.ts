import { useEffect, useState, useSyncExternalStore } from 'react';
import type { WorkoutDraft } from './workoutDraft';

/**
 * The running workout, held in memory and mirrored to localStorage. Typing delays the write; `readDraft`
 * returns the newer in-memory copy meanwhile, so nothing reads stale values.
 */
const memory = new Map<string, WorkoutDraft | null>();
const unsaved = new Set<string>();
const locked = new Set<string>();
const generations = new Map<string, number>();
const listeners = new Set<() => void>();
const writeDelay = 400;
let timeout: number | undefined;
let storageFailed = false;

function emit() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => { listeners.delete(listener); };
}

export function draftKey(owner: number) {
  return `workout.active.v1.${owner}`;
}

export function readDraft(key: string): WorkoutDraft | null {
  if (unsaved.has(key)) return memory.get(key) ?? null;
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null') as WorkoutDraft | null;
  } catch {
    return null;
  }
}

export function flushDrafts() {
  window.clearTimeout(timeout);
  if (!unsaved.size) return;
  let failed = false;
  for (const key of unsaved) {
    const draft = memory.get(key);
    try {
      if (draft) localStorage.setItem(key, JSON.stringify(draft));
      else localStorage.removeItem(key);
      unsaved.delete(key);
    } catch {
      failed = true;
    }
  }
  if (failed !== storageFailed) {
    storageFailed = failed;
    emit();
  }
}

window.addEventListener('pagehide', flushDrafts);
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flushDrafts(); });

function store(key: string, draft: WorkoutDraft | null, delay: boolean) {
  memory.set(key, draft);
  unsaved.add(key);
  window.clearTimeout(timeout);
  if (delay) timeout = window.setTimeout(flushDrafts, writeDelay);
  else flushDrafts();
  emit();
}

/** Applies an edit to the workout, if there still is one and it is not being saved. */
export function updateDraft(key: string, change: (draft: WorkoutDraft) => WorkoutDraft, { delay = false } = {}) {
  const draft = memory.get(key);
  if (!draft || locked.has(key)) return;
  const next = change(draft);
  if (next !== draft) store(key, next, delay);
}

/** Starts another workout, or discards this one. */
export function replaceDraft(key: string, draft: WorkoutDraft | null) {
  generations.set(key, draftGeneration(key) + 1);
  store(key, draft, false);
}

/** Changes whenever the workout is replaced, so a late Undo cannot reach a different one. */
export function draftGeneration(key: string) {
  return generations.get(key) ?? 0;
}

export function currentDraft(key: string) {
  return memory.get(key) ?? null;
}

export function lockDraft(key: string, on: boolean) {
  if (on) locked.add(key);
  else locked.delete(key);
}

/** After saving: the stored copy is removed only if it is still exactly what was saved. */
export function clearSavedDraft(key: string, saved: WorkoutDraft) {
  flushDrafts();
  generations.set(key, draftGeneration(key) + 1);
  try {
    if (localStorage.getItem(key) === JSON.stringify(saved)) localStorage.removeItem(key);
  } catch {
    storageFailed = true;
  }
  unsaved.delete(key);
  memory.set(key, null);
  emit();
}

export function useDraft(key: string) {
  useState(() => memory.set(key, readDraft(key)));
  useEffect(() => flushDrafts, [key]);
  return {
    draft: useSyncExternalStore(subscribe, () => currentDraft(key)),
    storageError: useSyncExternalStore(subscribe, () => storageFailed),
  };
}
