/** Pure locale/format configuration, not user data. The formatter is reusable
 * across repeated chart redraws and Angular template change detection. Keep
 * the cache bounded even if new controls ever expose variable options. */
const formats=new Map<string,Intl.NumberFormat>();
export function cachedNumberFormat(locale:string,options:Intl.NumberFormatOptions):Intl.NumberFormat {
 const key=locale+'\0'+JSON.stringify(options);
 const existing=formats.get(key);
 if(existing)return existing;
 const formatter=new Intl.NumberFormat(locale,options);
 if(formats.size>=64){
  const oldest=formats.keys().next().value;
  if(oldest!==undefined)formats.delete(oldest);
 }
 formats.set(key,formatter);
 return formatter;
}
