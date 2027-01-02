const {test}=require('node:test'),a=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),{patchNative}=require('./native-integration.cjs');
test('native candidate adds only approved routes, scoped settings, preserves existing auth and SW',()=>{
 const root=path.join(__dirname,'../..');const index=fs.readFileSync(path.join(root,'index.html'),'utf8'),sw=fs.readFileSync(path.join(root,'sw.js'),'utf8');
 const x=patchNative(index,sw);
 a.match(x.index,/if\(pmrSessionRoute\(session\)\)/);a.match(x.index,/pmr_supervisor_api/);a.match(x.index,/pmr:daily:/);a.match(x.index,/await pmrReviewAccess\(\)\?\[\.\.\.NT_CAT/);a.match(x.sw,/index\.html","\/pmr\.html/);a.doesNotMatch(x.index,/module\.exports=\{renderDaily,missing,mountDaily\}/);
 for(const html of [x.index,x.pmr])for(const m of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g))if(m[2].trim()&&!m[1].includes('type="application/'))new Function(m[2]);
 new Function(x.sw);
 a.throws(()=>patchNative(index.replace('  if (!session) return pageLogin();','// changed'),sw),/anchor missing/);
});
