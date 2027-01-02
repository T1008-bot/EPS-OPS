const {test}=require('node:test'),a=require('node:assert/strict'),{RULES,applyEdge,restoreEdge}=require('./edge-patches.cjs');
test('Relative entrypoint and original auxiliary files restored only from exact patched source and next version',()=>{
 const [version,ezbr_sha256,verify_jwt]=RULES['ia-texte'];
 const old={slug:'ia-texte',version,ezbr_sha256,verify_jwt,import_map:false,entrypoint_path:'/tmp/fixture/index.ts',files:[{name:'index.ts',content:'Deno.serve(async req=>{\n  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });\n});'},{name:'transcrire.ts',content:'// fixture only'}]};
 const guard='// synthetic guard';
 const patch=applyEdge(old,guard);
 a.equal(patch.entrypoint_path,'index.ts');a.equal(patch.files.length,3);
 const current={slug:old.slug,version:version+1,verify_jwt,import_map:false,entrypoint_path:'/tmp/fixture-next/index.ts',files:patch.files};
 a.deepEqual(restoreEdge(old,current,guard).files,old.files);
 a.throws(()=>restoreEdge(old,{...current,version:version+2},guard),/metadata drift/);
 a.throws(()=>restoreEdge(old,{...current,files:current.files.map((x,i)=>i===0?{...x,content:x.content+'\n// concurrent'}:x)},guard),/source drift/);
 a.throws(()=>applyEdge({...old,import_map:true},guard),/import map drift/);
});
