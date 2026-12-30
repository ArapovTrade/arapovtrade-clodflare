export interface TokenRoute {
  readonly id:string;
  readonly modules:readonly { readonly tokens:readonly string[]; readonly optional?:boolean }[];
}
export function unitKey(token:string):string {
  return token.startsWith('#')?'course:'+token.slice(1):'article:'+token.split('@')[0];
}
export function unitTarget(token:string):{slug:string;fragment?:string} {
  if(token.startsWith('#'))return {slug:'freeeducation',fragment:token.slice(1)};
  const [slug,fragment]=token.split('@');return {slug,fragment};
}
export function routeTokens(route:TokenRoute):string[] {
  return route.modules.flatMap(module=>module.optional?[]:module.tokens);
}
export function allRouteTokens(route:TokenRoute):string[] {
  return route.modules.flatMap(module=>module.tokens);
}

// Route objects are immutable canonical data. Reuse their deduplicated keys
// for both counters and progress checks without sharing mutable Sets.
const routeKeys=new WeakMap<TokenRoute,readonly string[]>();
export function routeUnitKeys(route:TokenRoute):readonly string[]{
  const saved=routeKeys.get(route);if(saved)return saved;
  const keys=[...new Set(routeTokens(route).map(unitKey))];routeKeys.set(route,keys);return keys;
}
