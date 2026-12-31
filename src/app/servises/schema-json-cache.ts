/** A navigation may inspect the same JSON-LD node in several services.
 * Reuse the parsed value only for exactly the same text, with weak ownership
 * so deleted page schemas do not accumulate over a long browsing session.
 * Consumers must not mutate the returned document.
 */
const parsed=new WeakMap<Element,{raw:string;value:any}>();
export function readSchemaJson(script:Element):any{
 const raw=script.textContent||'{}',previous=parsed.get(script);
 if(previous?.raw===raw)return previous.value;
 const value=JSON.parse(raw);
 parsed.set(script,{raw,value});
 return value;
}
