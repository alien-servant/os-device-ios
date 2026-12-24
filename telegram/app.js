const $=id=>document.getElementById(id),tg=window.Telegram?.WebApp;
if(tg?.initData){tg.ready();tg.expand();tg.setHeaderColor?.('#0c1116')}
let vm,session=0;
$('pick').onclick=()=>$('file').click();
$('file').onchange=()=>{$('pick').textContent=$('file').files[0]?.name||'Choose OS file';$('err').textContent=''};
function fit(){
 const s=$('screen'),g=$('guest'),w=s.offsetWidth,h=s.offsetHeight;
 if(!w||!h)return;
 const z=Math.min(g.clientWidth/w,g.clientHeight/h);
 s.style.transform='translate('+((g.clientWidth-w*z)/2)+'px,'+((g.clientHeight-h*z)/2)+'px) scale('+z+')'
}
const observer=new ResizeObserver(fit);observer.observe($('guest'));observer.observe($('screen'));
function show(on,status){
 $('home').hidden=on;for(const id of ['guest','keys','controls'])$(id).hidden=!on;
 $('state').textContent='● '+status; $('err').textContent=''
}
function stop(msg=''){
 session++;const old=vm;vm=null;old?.destroy().catch(()=>{});
 $('screen').innerHTML='<div></div><canvas style="display:none"></canvas>';
 show(false,'Standby');$('err').textContent=msg;$('type').value='';
 if(tg?.initData)tg.disableClosingConfirmation?.()
}
async function start(demo){
 let file=$('file').files[0];
 if(!demo&&!file)return $('file').click();
 const id=++session;show(true,'Loading…');
 try{
 let kind=demo?'cdrom':$('mode').value;
 let disk={url:'linux.iso'};
 if(!demo){
 if(!file.size)throw Error('This file is empty.');
 let b=new Uint8Array(await file.slice(0,65536).arrayBuffer());
 if(kind==='auto'){
 const sig=(i,n)=>String.fromCharCode(...b.slice(i,i+n));
 kind=sig(32769,5)==='CD001'||/\.iso$/i.test(file.name)?'cdrom':sig(514,4)==='HdrS'?'bzimage':[512,360*1024,720*1024,1228800,1474560,2949120].includes(file.size)?'fda':'hda'
 }
 if(kind==='fda'&&file.size<=1474560)file=new File([file,new Uint8Array(1474560-file.size)],file.name);
 if(kind==='hda'||kind==='cdrom'){
 let unit=kind==='hda'?512:2048;
 let pad=(unit-file.size%unit)%unit;
 if(pad)file=new File([file,new Uint8Array(pad)],file.name)
 }
 disk={buffer:file,async:kind==='hda'||kind==='cdrom'}
 }
 if(id!==session)return;
 $('screen').querySelector('canvas').hidden=false;
 vm=new V86({wasm_path:'v86.wasm',bios:{url:'seabios.bin'},vga_bios:{url:'vgabios.bin'},memory_size:128<<20,vga_memory_size:8<<20,disable_speaker:true,screen_container:$('screen'),[kind]:disk,boot_order:({cdrom:0x123,hda:0x132,fda:0x231})[kind]||0,autostart:true});
 vm.add_listener('emulator-started',()=>{if(session===id)show(true,'CPU on · '+kind.toUpperCase())});
 vm.add_listener('download-error',()=>{if(session===id)stop('Could not load a machine component. Reload and try again.')});
 if(tg?.initData)tg.enableClosingConfirmation?.()
 }catch(e){if(id===session)stop(e.message+' Try another boot method.')}
}
$('boot').onclick=()=>start(false);$('demo').onclick=()=>start(true);
$('off').onclick=()=>stop();$('retry').onclick=()=>stop('Select another boot method and boot again. Session changes were discarded.');
$('type').onfocus=()=>vm?.keyboard_set_enabled(false);
$('type').onblur=()=>vm?.keyboard_set_enabled(true);
$('type').oninput=e=>{vm?.keyboard_send_text(e.target.value);e.target.value=''};
$('type').onkeydown=e=>{if([8,13].includes(e.keyCode)){e.preventDefault();vm?.keyboard_send_keys([e.keyCode])}};
document.querySelectorAll('[data-k]').forEach(el=>el.onclick=()=>vm?.keyboard_send_keys([+el.dataset.k]));
window.onunhandledrejection=e=>{if(vm)stop('Machine error. Try another boot method or a smaller image.')};
