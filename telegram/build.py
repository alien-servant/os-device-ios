from pathlib import Path as P
import json,base64,shutil,hashlib,subprocess,urllib.request
n=P('node_modules')
a=P('dist');shutil.copytree('web',a,dirs_exist_ok=True)
def b64(f):return base64.b64encode(f.read_bytes()).decode()
def emit(name,code):
 (a/(name+'.js')).write_text('window.workerFile=new Blob(['+json.dumps(code)+'],{type:"text/javascript"});')
def bundle(entry):
 return subprocess.check_output([n/'.bin/esbuild','--bundle','--platform=browser','--format=iife','--define:process.env.FENGARICONF=undefined','--define:process=undefined','--external:fs','--external:os','--external:path','--external:child_process','--external:readline-sync','--external:tmp','--minify','--log-level=error'],input=entry.encode()).decode()
def bios(name,expected):
 f=P(name)
 if not f.exists():f.write_bytes(urllib.request.urlopen('https://raw.githubusercontent.com/copy/v86/master/bios/'+name).read())
 assert hashlib.sha256(f.read_bytes()).hexdigest()==expected
 return b64(f)
v=n/'v86'
assets=dict(pc=b64(v/'build/v86-fallback.wasm'),rv=P('rv.b64').read_text().strip(),bios=bios('seabios.bin','73e3f359102e3a9982c35fce98eb7cd08f18303ac7f1ba6ebfbe6cdc1c244d98'),vga=bios('vgabios.bin','a4bc0d80cc3ca028c73dafa8fee396b8d054ce87ebd8abfbd31b06b437607880'))
(a/'assets.js').write_text('const rom='+json.dumps(assets))
shutil.copy(v/'build/libv86.js',a)
shutil.copy(v/'LICENSE',a/'v86.txt')
w=P('worker.js').read_text()
c=n/'@live-codes/clang-wasm'
files={str(f.relative_to(c/'assets')):b64(f) for f in (c/'assets').rglob('*') if f.is_file()}
emit('compiler','const files='+json.dumps(files)+';\n'+(c/'dist/clang-wasm.global.js').read_text()+'\n'+w)
emit('assembler',(n/'wabt/index.js').read_text()+'\n'+w)
common=P('runtime.js').read_text()
mp=n/'@micropython/micropython-webassembly-pyscript'
py=(mp/'micropython.mjs').read_text().replace('export default _createMicroPythonModule','').replace('export async function','async function').replace('import.meta.url','"https://orbit.invalid/mp.js"')
emit('py',py+'\nconst pythonURL="data:application/wasm;base64,'+b64(mp/'micropython.wasm')+'";\n'+common)
emit('lua',bundle("globalThis.fengari=require('fengari')")+'\n'+common)
emit('sql',(n/'sql.js/dist/sql-wasm-inline.js').read_text()+'\n'+common)
q=(n/'quickjs-emscripten/dist/index.global.js').read_text()
emit('js',q+'\n'+common)
emit('ts',(n/'typescript/lib/typescript.js').read_text()+'\n'+q+'\n'+common)
coffee=(n/'coffeescript/lib/coffeescript-browser-compiler-modern/coffeescript.js').read_text().rsplit('export{',1)[0].replace('export default CoffeeScript;','')
emit('coffee',coffee+'\n'+q+'\n'+common)
licenses=[c/'THIRD-PARTY-NOTICES.md']
for package in n.glob('*/package.json'):
 licenses.extend(package.parent.glob('LICENSE*'))
for package in n.glob('@*/*/package.json'):
 licenses.extend(package.parent.glob('LICENSE*'))
(a/'Toolchain.txt').write_text('\n'.join(str(f)+'\n'+f.read_text(errors='replace') for f in licenses if f.is_file()))
