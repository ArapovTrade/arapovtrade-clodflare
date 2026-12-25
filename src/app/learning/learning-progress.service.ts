import { DOCUMENT } from '@angular/common';
import { Injectable, Inject, signal, computed, NgZone } from '@angular/core';
import { learningRoutes, learningUnitIds, LearningRoute, routeTokens, unitKey } from './learning-routes.data';

export const LEARNING_STORAGE_KEY = 'arapov-learning-v1';
interface LearningState { completed: string[]; active: string; }
const routeIds = new Set(learningRoutes.map(route => route.id));
export function parseLearningState(value: string | null): LearningState {
  try {
    const parsed = value ? JSON.parse(value) : {};
    return {
      completed: Array.isArray(parsed?.completed) ? [...new Set<string>(parsed.completed.filter((id: unknown): id is string => typeof id === 'string' && learningUnitIds.has(id)))] : [],
      active: typeof parsed?.active === 'string' && routeIds.has(parsed.active) ? parsed.active : learningRoutes[0].id,
    };
  } catch { return {completed: [], active: learningRoutes[0].id}; }
}

@Injectable({providedIn: 'root'})
export class LearningProgressService {
  private readonly state = signal<LearningState>(parseLearningState(null));
  readonly completed = computed(() => new Set(this.state().completed));
  readonly active = computed(() => this.state().active);
  readonly totalDone = computed(() => this.state().completed.length);
  readonly ready = signal(false);
  readonly persistent = signal(true);
  private listeners = new Set<() => void>();
  private storageListener?: (event: StorageEvent) => void;

  constructor(@Inject(DOCUMENT) private readonly document: Document, private readonly zone: NgZone) {}

  init(): void {
    const view = this.document.defaultView;
    if (!view || this.ready()) return;
    this.state.set(this.read());
    this.storageListener = event => {
      if (event.key !== LEARNING_STORAGE_KEY && event.key !== null) return;
      this.zone.run(() => { this.state.set(this.read()); this.notify(); });
    };
    view.addEventListener('storage', this.storageListener);
    this.ready.set(true);
  }

  destroy(): void {
    if (this.storageListener) this.document.defaultView?.removeEventListener('storage', this.storageListener);
    this.listeners.clear();
  }

  private read(): LearningState {
    try {
      return parseLearningState(this.document.defaultView?.localStorage.getItem(LEARNING_STORAGE_KEY) ?? null);
    } catch {
      this.persistent.set(false);
      return this.state();
    }
  }

  private update(change: (previous: LearningState) => LearningState): void {
    if (!this.ready()) this.init();
    const previous = this.persistent() ? this.read() : this.state();
    const next = change(previous);
    this.state.set(next);
    try {
      this.document.defaultView?.localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(next));
      this.persistent.set(true);
    } catch { this.persistent.set(false); }
    this.notify();
  }

  choose(id: string): void {
    if (routeIds.has(id) && id !== this.active()) this.update(previous => ({...previous, active: id}));
  }

  toggle(id: string): void {
    if (!learningUnitIds.has(id)) return;
    this.zone.run(() => this.update(previous => {
      const completed = new Set(previous.completed);
      if (completed.has(id)) completed.delete(id); else completed.add(id);
      return {...previous, completed: [...completed]};
    }));
  }

  routeDone(route: LearningRoute): number {
    return [...new Set(routeTokens(route).map(unitKey))].filter(id => this.completed().has(id)).length;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void { for (const listener of this.listeners) listener(); }
}
