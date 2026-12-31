
import { Injectable, Inject, signal, computed, NgZone, DOCUMENT } from '@angular/core';
import { learningRoutes, learningUnitIds, researchTopicSlugs } from './learning-runtime-index.data';
import {routeUnitKeys} from './learning-route-keys';
import type {LearningRoute} from './learning-routes.data';

export const LEARNING_STORAGE_KEY = 'arapov-learning-v1';
// Independent durable fields preserve concurrent theory/course marks.
// The earlier aggregate remains a compatibility mirror; applied studies
// keep their own existing per-slug keys and never enter this aggregate.
export const LEARNING_FIELD_PREFIX = LEARNING_STORAGE_KEY + ':field:';
const ACTIVE_FIELD = LEARNING_FIELD_PREFIX + 'active';
const unitField = (id:string) => LEARNING_FIELD_PREFIX + 'unit:' + id;
// Independent article keys intentionally avoid read/modify/write on a shared
// JSON array when two tabs mark different practical articles at the same time.
export const APPLIED_STUDY_STORAGE_PREFIX = 'arapov-applied-study-v1:';
export function appliedStudySlug(key: string): string | null {
  const slug = key.startsWith('article:') ? key.slice(8) : '';
  return researchTopicSlugs.has(slug) ? slug : null;
}
export function appliedStudyStorageKey(slug: string): string {
  return APPLIED_STUDY_STORAGE_PREFIX + slug;
}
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

export function readLearningStorage(store: Pick<Storage,'getItem'>, pending: ReadonlyMap<string,string> = new Map()): LearningState {
  const base = parseLearningState(store.getItem(LEARNING_STORAGE_KEY));
  const completed = new Set(base.completed);
  const field = (key:string) => pending.get(key) ?? store.getItem(key);
  for (const id of learningUnitIds) {
    const value=field(unitField(id));
    if(value==='1') completed.add(id); else if(value==='0') completed.delete(id);
  }
  const active=field(ACTIVE_FIELD);
  return {completed:[...completed].sort(),active:active && routeIds.has(active) ? active : base.active};
}

@Injectable({providedIn: 'root'})
export class LearningProgressService {
  private readonly state = signal<LearningState>(parseLearningState(null));
  private readonly applied = signal<ReadonlySet<string>>(new Set());
  readonly appliedDone = computed(() => this.applied().size);
  readonly completed = computed(() => new Set([...this.state().completed, ...[...this.applied()].map(slug => 'article:' + slug)]));
  readonly active = computed(() => this.state().active);
  readonly totalDone = computed(() => this.state().completed.length);
  readonly ready = signal(false);
  readonly persistent = signal(true);
  private listeners = new Set<() => void>();
  private storageListener?: (event: StorageEvent) => void;
  private readonly pending = new Map<string,string>();

  constructor(@Inject(DOCUMENT) private readonly document: Document, private readonly zone: NgZone) {}

  init(): void {
    const view = this.document.defaultView;
    if (!view || this.ready()) return;
    this.state.set(this.read());
    this.applied.set(this.readApplied());
    this.storageListener = event => {
      if (event.key !== LEARNING_STORAGE_KEY && event.key !== null &&
          !event.key.startsWith(APPLIED_STUDY_STORAGE_PREFIX) && !event.key.startsWith(LEARNING_FIELD_PREFIX)) return;
      this.zone.run(() => {
        if(event.key===null)this.pending.clear();
        if (event.key === LEARNING_STORAGE_KEY || event.key === null || event.key.startsWith(LEARNING_FIELD_PREFIX)) {
          const next=this.read();this.state.set(next);
          if(event.key!==null && (event.key!==LEARNING_STORAGE_KEY || event.newValue!==null))this.mirror(next);
        }
        if (event.key === null) this.applied.set(this.readApplied());
        else if (event.key.startsWith(APPLIED_STUDY_STORAGE_PREFIX)) {
          this.refreshAppliedKey(event.key.slice(APPLIED_STUDY_STORAGE_PREFIX.length));
        }
        this.notify();
      });
    };
    // Ignore unrelated storage events without scheduling a framework update.
    // The listener explicitly enters Angular only for actual learning keys.
    const listener=this.storageListener;
    this.zone.runOutsideAngular(()=>view.addEventListener('storage', listener));
    this.ready.set(true);
  }

  suspend(): void {
    if (this.storageListener) this.document.defaultView?.removeEventListener('storage', this.storageListener);
    this.storageListener = undefined;
    this.ready.set(false);
  }

  destroy(): void {
    this.suspend();
    this.listeners.clear();
  }

  private read(): LearningState {
    try {
      const store=this.document.defaultView?.localStorage;
      return store ? readLearningStorage(store,this.pending) : this.state();
    } catch {
      this.persistent.set(false);
      return this.state();
    }
  }

  private readApplied(): ReadonlySet<string> {
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) return this.applied();
      return new Set([...researchTopicSlugs].filter(slug => storage.getItem(appliedStudyStorageKey(slug)) === '1'));
    } catch {
      this.persistent.set(false);
      return this.applied();
    }
  }

  private refreshAppliedKey(slug: string): void {
    if (!researchTopicSlugs.has(slug)) return;
    try {
      const storage=this.document.defaultView?.localStorage;
      if(!storage)return;
      // An event's value can already be stale when two tabs toggle quickly.
      // Read this one key, retaining the other independent marks.
      const marked=storage.getItem(appliedStudyStorageKey(slug))==='1';
      if(this.applied().has(slug)===marked)return;
      const next=new Set(this.applied());
      if(marked)next.add(slug);else next.delete(slug);
      this.applied.set(next);
    } catch { this.persistent.set(false); }
  }

  private toggleApplied(slug: string): void {
    if (!this.ready()) this.init();
    let marked = this.applied().has(slug);
    try {
      const storage = this.document.defaultView?.localStorage;
      if (!storage) throw new Error('Storage unavailable');
      const key = appliedStudyStorageKey(slug);
      // Use the current value from this key, not a stale tab snapshot.
      marked = storage.getItem(key) === '1';
      if (marked) storage.removeItem(key); else storage.setItem(key, '1');
      this.applied.set(this.readApplied());
      this.persistent.set(true);
    } catch {
      // In blocked-storage contexts the current tab still works.
      const local = new Set(this.applied());
      if (marked) local.delete(slug); else local.add(slug);
      this.applied.set(local);
      this.persistent.set(false);
    }
    this.notify();
  }

  private mirror(state:LearningState):void {
    try {
      const store=this.document.defaultView?.localStorage;if(!store)return;
      const raw=JSON.stringify(state);
      if(store.getItem(LEARNING_STORAGE_KEY)!==raw)store.setItem(LEARNING_STORAGE_KEY,raw);
    }catch{this.persistent.set(false);}
  }

  private update(key:string,value:string,change:(previous:LearningState)=>LearningState):void {
    if (!this.ready()) this.init();
    // The authoritative full merge after writing independent fields already
    // sees all other tabs' writes. An earlier full scan repeats that work.
    this.state.set(change(this.state()));
    this.pending.set(key,value);
    try {
      const store=this.document.defaultView?.localStorage;
      if(!store)throw new Error('Storage unavailable');
      for(const [field,desired] of this.pending){store.setItem(field,desired);this.pending.delete(field);}
      const next=readLearningStorage(store);this.state.set(next);
      this.persistent.set(true);this.mirror(next);
    }catch{
      this.persistent.set(false);
      // Even if writing fails, recover any readable concurrent fields and
      // overlay our pending local changes. If reading also fails, keep the
      // in-memory state we already updated.
      this.state.set(this.read());
    }
    this.notify();
  }

  choose(id: string): void {
    if (routeIds.has(id) && id !== this.active()) this.update(ACTIVE_FIELD,id,previous=>({...previous,active:id}));
  }

  toggle(id: string): void {
    const slug = appliedStudySlug(id);
    if (slug) { this.zone.run(() => this.toggleApplied(slug)); return; }
    if (!learningUnitIds.has(id)) return;
    // Reflect the button the learner actually pressed, not a newer choice
    // in a tab whose storage notification has not yet been received.
    const complete=!this.completed().has(id);
    this.zone.run(()=>this.update(unitField(id),complete?'1':'0',previous=>{
      const completed=new Set(previous.completed);
      if(complete)completed.add(id);else completed.delete(id);
      return {...previous,completed:[...completed].sort()};
    }));
  }

  private readonly routeCounts = new WeakMap<LearningRoute,{completed:ReadonlySet<string>;count:number}>();
  routeDone(route: LearningRoute): number {
    const completed=this.completed(),cached=this.routeCounts.get(route);
    if(cached?.completed===completed)return cached.count;
    let count=0;for(const id of routeUnitKeys(route))if(completed.has(id))count++;
    this.routeCounts.set(route,{completed,count});return count;
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify(): void { for (const listener of this.listeners) listener(); }
}
