import {tools} from './src/tools.mjs';
const keys=new Set(['event','review','source','tool']);
const reviewIds=new Set(['ai-coding-cli-test']);
export function eventFields(x){
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).some(k=>!keys.has(k)))return;
 const {event,review,source,tool}=x;
 if(!['review_view','tool_click'].includes(event)||!reviewIds.has(review)||!['bluesky','threads','other'].includes(source))return;
 if(event==='tool_click'?!Object.hasOwn(tools,tool):tool!==undefined)return;
 return [event,review,source,tool??''];
}
const done=(status)=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(url.pathname!=='/api/event')return env.ASSETS.fetch(request);
 if(request.method!=='POST')return done(405);
 if(request.headers.get('origin')!==url.origin)return done(403);
 if(request.headers.get('content-type')?.split(';')[0]!=='application/json')return done(415);
 if(!request.body)return done(400);
 try{
  const reader=request.body.getReader();const decoder=new TextDecoder();let bytes=0,value='';
  for(;;){const part=await reader.read();if(part.done)break;bytes+=part.value.length;if(bytes>512){await reader.cancel();return done(413);}value+=decoder.decode(part.value,{stream:true});}
  const fields=eventFields(JSON.parse(value+decoder.decode()));if(!fields)return done(400);
  if(!env.Analytics)return done(503);
  env.Analytics.writeDataPoint({blobs:fields,indexes:[fields[1]],doubles:[1]});
  return done(204);
 }catch{return done(400);}
}};