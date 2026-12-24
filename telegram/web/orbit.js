'use strict';
const $=id=>document.getElementById(id), say=s=>$('notice').textContent=s,bytes=k=>Uint8Array.from(atob(rom[k]),c=>c.charCodeAt(0)).buffer;
let vm,queue=[],running=false;
const scripts=['py','js','ts','coffee','sql','lua'];
let activeWorker;
const tg=window.Telegram?.WebApp;
if(tg){tg.ready();tg.expand();if(tg.isVersionAtLeast('7.7'))tg.disableVerticalSwipes();tg.BackButton.onClick(()=>$('stop').click())}

function runProgram(data,mode){
 const term=$('term');
 $('display').hidden=true;term.hidden=false;$('guest').onclick=null;
 const binary=mode==='wasm'||mode==='wat';
 term.textContent=scripts.includes(mode)?'Loading runtime…':mode==='wasm'?'Starting binary…':'Compiling locally…';
 const script=document.createElement('script');
 script.src=scripts.includes(mode)?mode+'.js':binary?'assembler.js':'compiler.js';
 script.onerror=()=>term.textContent='Compiler failed to load.';
 script.onload=()=>{
 if(!running)return;
 const url=URL.createObjectURL(window.workerFile);window.workerFile=null;
 const worker=activeWorker=new Worker(url);
 const finish=msg=>{term.textContent=msg;worker.terminate();URL.revokeObjectURL(url)};
 worker.onmessage=e=>finish(e.data);
 worker.onerror=e=>finish(e.message||'Worker stopped. This device may lack memory or required WebAssembly features.');
 worker.postMessage({mode,data},[data]);
 };
 document.head.append(script)
}

function identify(b,name){
 const ext=name.toLowerCase().split('.').pop();
 if(new DataView(b).byteLength>=4&&new DataView(b).getUint32(0)===0x0061736d)return 'wasm';
 const langs={py:'py',pyw:'py',lua:'lua',js:'js',ts:'ts',coffee:'coffee',sql:'sql',c:'c',cpp:'cpp',cxx:'cpp',cc:'cpp',m:'objc',mm:'objcpp',wat:'wat',wasm:'wasm'};
 if(Object.hasOwn(langs,ext))return langs[ext];

 const v=new Uint8Array(b),match=(i,s)=>s.split('').every((c,j)=>v[i+j]===c.charCodeAt(0));
 if(match(0x202,'HdrS'))return 'bzimage';
 if(match(0x8001,'CD001'))return 'cdrom';
 if(match(48,'RISCV')||match(56,'RSC\x05'))return 'rv';
 for(let i=0;i+12<=Math.min(8192,v.length);i+=4)if(match(i,'\x02\xb0\xad\x1b'))return 'multiboot';
 if(match(510,'\x55\xaa'))return [512,163840,184320,327680,368640,737280,1228800,1474560,2949120].includes(b.byteLength)?'fda':'hda';
 if(match(0,'\x7fELF'))return 'elf';
 if(/\.iso$/i.test(name))return 'cdrom';
 if(/rv32|riscv/i.test(name))return 'rv';
 const ops=[3,15,19,23,35,47,51,55,99,103,111,115];
 let count=0;
 while(count<8&&count*4+4<=v.length&&ops.includes(v[count*4]&127))count++;
 if(count>=3)return 'rv';
 if(match(0,'PK\x03\x04')||match(0,'\x1f\x8b'))throw Error('Extract the archive first, then select the image inside.');
 if(v.length<=510&&v.some(x=>x!==0))return 'sector';
 if(v.length>=512)return 'probe';
 throw Error('No boot instructions found. Choose another image.');
}
function loadRV(cpu,data,elf){
 const size=67104768,base=0x80000000;
 if(!elf){new Uint8Array(cpu.memory.buffer,cpu.start(0),data.byteLength).set(new Uint8Array(data));return}
 const d=new DataView(data),u=i=>d.getUint32(i,true),h=i=>d.getUint16(i,true);
 if(data.byteLength<52||d.getUint8(4)!==1||d.getUint8(5)!==1||h(18)!==243||h(16)!==2)
 throw Error('Expected a 32-bit RISC-V executable or a PC Multiboot kernel.');
 let entry=u(24),off=u(28),stride=h(42),n=h(44),segments=[],valid=false;
 if(!n||stride<32||off+n*stride>data.byteLength||n>256)throw Error('Invalid ELF program headers.');
 for(let i=0;i<n;i++,off+=stride){
 if(u(off)!==1)continue;
 let src=u(off+4),addr=u(off+12)||u(off+8),len=u(off+16),mem=u(off+20);
 if(addr<base||addr+mem>base+size||len>mem||src+len>data.byteLength)throw Error('ELF segment does not fit guest memory.');
 if(entry>=addr&&entry<addr+len)valid=true;
 segments.push({src,addr,len});
 }
 if(!valid||entry%4)throw Error('Invalid RV32IMA entry address.');
 const ram=new Uint8Array(cpu.memory.buffer,cpu.start(entry),size);
 for(const {src,addr,len} of segments)ram.set(new Uint8Array(data,src,len),addr-base);
}
function button(parent,label,fn){let b=document.createElement('button');b.textContent=label;b.onclick=fn;parent.append(b)}
$('pick').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;e.target.value='';
 $('pick').disabled=true;
 try{
 if(!f.size||f.size>128*1048576)throw Error('Choose a nonempty file up to 128 MiB.');
 say('Reading image…');const data=await f.arrayBuffer(),mode=identify(data,f.name);
 say('');
 launch({data,mode,name:f.name})
 }catch(err){say(err.message)}finally{$('pick').disabled=false}
};
$('stop').onclick=()=>{running=false;tg?.BackButton.hide();activeWorker?.terminate();location.reload()};
window.onerror=(m)=>say(String(m));window.onunhandledrejection=e=>say(String(e.reason));
function fit(){
 if(!running)return;
 const view=window.visualViewport,run=$('run');
 run.style.top=(view?view.offsetTop:0)+'px';
 run.style.height=(view?view.height:innerHeight)+'px';
 const d=$('display'),s=d.firstElementChild;
 if(!s.offsetHeight||!s.scrollWidth)return;
 const scale=Math.min(d.clientWidth/s.scrollWidth,d.clientHeight/s.offsetHeight);
 s.style.transform='scale('+scale+')';
 s.style.left=((d.clientWidth-s.scrollWidth*scale)/2)+'px';
 s.style.top=((d.clientHeight-s.offsetHeight*scale)/2)+'px';
}
window.onresize=fit;
if(window.visualViewport)for(let evt of ['resize','scroll'])visualViewport.addEventListener(evt,fit);
new ResizeObserver(fit).observe($('guest'));
$('guest').onclick=()=>{
 if(!$('status').hidden)return;
 const panel=$('inputPanel');
 panel.hidden=!panel.hidden;
 if(panel.hidden)$('line').blur();else $('line').focus({preventScroll:true});
 fit()
};
async function launch({data,mode,name}){
 if(running)return;
 if(mode==='rv'&&data.byteLength>67104768){say('This RISC-V image exceeds the 64 MiB board memory.');return}
 running=true;
 $('home').hidden=true;$('run').hidden=false;document.body.classList.add('active');$('guest').append($('notice'));window.scrollTo(0,0);fit();
 tg?.BackButton.show();
 if(scripts.includes(mode)||['c','cpp','objc','objcpp','wat','wasm'].includes(mode)){runProgram(data,mode);return}
 if(mode==='sector'){
 const boot=new Uint8Array(512);boot.set(new Uint8Array(data));boot.set([85,170],510);data=boot.buffer;mode='fda';
 say('Trying the raw bytes as an x86 boot sector in memory.');
 }
 if(mode==='probe'){
 mode='hda';
 if(data.byteLength%512){const disk=new Uint8Array(Math.ceil(data.byteLength/512)*512);disk.set(new Uint8Array(data));data=disk.buffer}
 say('Unrecognized format. Trying a PC disk. If it stalls, tap Shut Down.');
 }
 const rv=mode==='rv'||mode==='elf';$('status').textContent=rv?'RV32IMA · Serial console':'x86 · '+mode.toUpperCase();
 $('term').hidden=!rv;$('display').hidden=rv;
 if($('notice').textContent)setTimeout(()=>{if($('status').hidden)say('')},3500);
 const send=()=>{let value=$('line').value;if(rv)queue.push(...new TextEncoder().encode(value+'\r'));else{if(value)vm.keyboard_send_text(value);vm.keyboard_send_keys([13])}$('line').value=''};
 $('send').onclick=send;$('line').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();send()}};
 for(let [key,n] of Object.entries({Esc:27,Tab:9,'↑':38,'↓':40,'←':37,'→':39,'⌫':8}))button($('keys'),key,()=>{if(rv)queue.push(...({38:[27,91,65],40:[27,91,66],37:[27,91,68],39:[27,91,67]}[n]||[n]));else vm.keyboard_send_keys([n])});
 try{
 if(rv){
 let buf='',term=$('term'),{instance}=await WebAssembly.instantiate(bytes('rv'),{env:{input:read=>read?(queue.shift()||0):+!!queue.length,out:n=>{if(n&255)buf+=String.fromCharCode(n&255)}}});
 let cpu=instance.exports;loadRV(cpu,data,mode==='elf');
 let prev=performance.now();
 function tick(){if(!running)return;let t=performance.now(),r=cpu.step(Math.min(50000,Math.floor((t-prev)*1000)));prev=t;for(let i=0;i<8&&r===0&&performance.now()-t<10;i++)r=cpu.step(0);
 if(buf){term.textContent=(term.textContent+buf).slice(-24000);term.scrollTop=term.scrollHeight;buf=''}
 if(r===0x5555||r===0x7777){$('status').hidden=false;$('status').textContent='Guest halted';return}
 setTimeout(tick,r===1?10:0)}tick();return
 }
 if(mode==='fda'&&data.byteLength===512){let a=new Uint8Array(1474560);a.set(new Uint8Array(data));data=a.buffer}
 vm=new V86({wasm_fn:async imports=>(await WebAssembly.instantiate(bytes('pc'),imports)).instance.exports,bios:{buffer:bytes('bios')},vga_bios:{buffer:bytes('vga')},screen_container:$('display'),memory_size:64<<20,vga_memory_size:4<<20,disable_speaker:true,boot_order:mode==='cdrom'?0x213:mode==='fda'?0x321:0x132,[mode]:{buffer:data},autostart:true});
 setInterval(fit,300);
 }catch(err){$('status').hidden=false;$('status').textContent='Unable to boot';$('keys').hidden=true;$('line').parentElement.hidden=true;$('term').hidden=true;say(err.message+' Tap Shut Down to choose a different file.')}
}
