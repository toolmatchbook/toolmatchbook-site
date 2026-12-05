const review=document.querySelector('[data-review]')?.dataset.review;
if(review && import.meta.env.PUBLIC_TELEMETRY === 'true'){
 const raw=new URL(location.href).searchParams.get('utm_source')?.toLowerCase();
 const source=['bluesky','threads'].includes(raw)?raw:'other';
 const send=(event,tool)=>{try{fetch('/api/event',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({event,review,source,tool}),keepalive:true,credentials:'omit'}).catch(()=>{});}catch{}};
 send('review_view');
 function track(e){if(e.type==='auxclick'&&e.button!==1)return; const tool=e.target.closest('a[data-tool]')?.dataset.tool; if(tool)send('tool_click',tool);}
 document.addEventListener('click',track);document.addEventListener('auxclick',track);
}