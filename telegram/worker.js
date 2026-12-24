self.onmessage=async ({data:{mode,data}})=>{
 try{
 const text=()=>new TextDecoder().decode(data);
 if(mode==='wat'||mode==='wasm'){
 let binary=data;
 if(mode==='wat'){
  const w=await WabtModule(),m=w.parseWat('input.wat',text());m.resolveNames();m.validate();binary=m.toBinary({}).buffer;m.destroy();
 }
 let out='',put=n=>{if(out.length<65536)out+=String.fromCharCode(n&255)};
 const {instance}=await WebAssembly.instantiate(binary,{env:{putchar:put}});
 const e=instance.exports,fn=e._start||e.main||e.run;
 if(typeof fn!=='function'&&!out)throw Error('Module needs a start function or an exported main, run or _start.');
 const val=typeof fn==='function'?fn():undefined;
 postMessage(out+(val===undefined?'':'\nResult  '+String(val))+'\nCompleted');return
 }
 self.fetch=async url=>{
 let key=new URL(url.url||url).pathname.slice(1);
 if(!Object.hasOwn(files,key))throw Error('Missing local compiler asset '+key);
 const raw=atob(files[key]);delete files[key];
 const arr=new Uint8Array(raw.length);for(let i=0;i<arr.length;i++)arr[i]=raw.charCodeAt(i);
 return new Response(arr,{headers:{'Content-Length':String(arr.length),'Content-Type':key.endsWith('json')?'application/json':'application/octet-stream'}})
 };
 const c=await clangWasm.createCompiler(mode,{baseUrl:'https://orbit.invalid/'});
 const r=await c.run(text(),'');
 postMessage((r.output||r.stdout||r.stderr||JSON.stringify(r.errors)||'').slice(0,65536)+'\nExit code  '+r.exitCode)
 }catch(e){postMessage('Could not run this file.\n'+String(e.message||e).slice(0,4096))}
}
