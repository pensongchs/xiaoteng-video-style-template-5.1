import {cpSync,existsSync,mkdirSync,writeFileSync} from 'node:fs';
import {resolve,dirname,join,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
const skill=resolve(dirname(fileURLToPath(import.meta.url)),'..'),target=resolve(process.argv[2]||'');
if(!process.argv[2])throw Error('用法 node scripts/create-project.mjs 当期工程绝对路径');
if(target===skill||target.startsWith(skill+sep))throw Error('当期工程须放在Skill之外，不要在模板安装目录里写成片');
if(existsSync(join(target,'package.json')))throw Error('已有工程请续接，不覆盖');
mkdirSync(target,{recursive:true});
cpSync(join(skill,'正片/template'),target,{recursive:true,filter:p=>!/(^|[\\/])(node_modules|out|检查|\.runtime|dist|build|\.cache)([\\/]|$)/.test(p) && !/public[\\/]episode[\\/].+\.(wav|mp3|m4a|aac|flac|ogg)$/i.test(p)});
// 新工程从空镜头表开始；版式示例保留在模板预览中，不混入真实口播。
writeFileSync(join(target,'src/demo/shots.ts'), `import type {Shot} from '../style/types.ts';\nexport const SUBTITLE = {show: true, highlight: true};\nexport const SHOTS: Shot[] = [];\n`);
writeFileSync(join(target,'episode-plan.json'), JSON.stringify({purpose:'本期镜头表',shots:[]}, null, 2)+'\n');
cpSync(join(skill,'references/跨工具制作.md'),join(target,'AGENTS.md'));
console.log('工程已创建：'+target+'；按工程 AGENTS.md 运行 setup、prepare、storyboard、review 与 render。');
