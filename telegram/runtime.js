self.onmessage=async event=>{
 const {data,mode}=event.data;
 let src=new TextDecoder().decode(data),out='';
 const line=(...vals)=>{if(out.length<65536)out+=(vals.join(' ')+'\n').slice(0,65536)};
 try{
 if(mode==='py'){
 const mp=await loadMicroPython({url:pythonURL,heapsize:8388608,stdout:line,stderr:line,stdin:()=>null});
 mp.runPython(src+'\n');mp.runPython('print()')
 }else if(mode==='lua'){
 const {lua,lauxlib,lualib,to_luastring,to_jsstring}=fengari,L=lauxlib.luaL_newstate();
 lualib.luaL_openlibs(L);lua.lua_pushjsfunction(L,l=>{
 let vals=[];const count=lua.lua_gettop(l);
 for(let i=1;i<=count;i++)vals.push(to_jsstring(lauxlib.luaL_tolstring(l,i)));
 line(...vals);return 0});
 lua.lua_setglobal(L,to_luastring('print'));
 if(lauxlib.luaL_dostring(L,to_luastring(src)))throw Error(lua.lua_tojsstring(L,-1));
 }else if(mode==='sql'){
 const SQL=await initSqlJs(),db=new SQL.Database();
 for(const table of db.exec(src)){line(table.columns.join(' | '));for(const row of table.values)line(row.join(' | '))}
 db.close()
 }else{
 if(mode==='ts')src=ts.transpileModule(src,{compilerOptions:{target:ts.ScriptTarget.ES2020}}).outputText;
 if(mode==='coffee')src=CoffeeScript.compile(src,{bare:true});
 const q=await QJS.getQuickJS(),ctx=q.newContext();
 const printFn=ctx.newFunction('print',(...args)=>line(...args.map(x=>ctx.dump(x))));
 ctx.setProp(ctx.global,'print',printFn);printFn.dispose();
 const result=ctx.evalCode('globalThis.console={log:print,warn:print,error:print};\n'+src);
 if(result.error){const o=ctx.dump(result.error);throw Error(o.message||String(o))}
 result.value.dispose();ctx.dispose()
 }
 postMessage(out.trimEnd()+'\n\nCompleted')
 }catch(e){postMessage(out+'\n'+String(e.message||e).slice(0,4000))}
}
