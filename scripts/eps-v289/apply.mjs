import fs from 'node:fs';

export function apply289(html) {
  const edit = (source, replacement) => {
    if (!source || html.split(source).length !== 2) throw Error('Intégration connexion ambiguë');
    html = html.replace(source, () => replacement);
  };
  const client = html.match(/const sb = supabase\.createClient\("[^"]+", "[^"]+"\);/)?.[0];
  // Supabase JS 2.45 reads PKCE codes at construction even with detectSessionInUrl off.
  // Consume and scrub the callback first so only our guarded exchange runs.
  const read = file => fs.readFileSync(new URL(file,import.meta.url),'utf8');
  const ui = read('./interface.js').replace('<!-- airport290 -->', read('./airport.svg'));
  const keys = read('../eps-v292/keys.mjs').replace(/^export /gm,'');
  const code = 'const epsKeys292=(()=>{\n'+keys+'\nreturn mountKeys;\n})();\n'+read('../eps-v292/eps.js')+'\n'+read('./auth.js') + '\n' + ui;
  html=html.replace('</head>', ()=>'<style>'+read('./login.css')+read('../eps-v292/keys.css')+'</style></head>');
  const loginStart=html.indexOf('  $("#app").innerHTML =',html.indexOf('function pageLogin(err)'));
  const loginEnd=html.indexOf('  $("#mdpo").onclick',loginStart);
  if(loginStart<0 || loginEnd<loginStart)throw Error("Page de connexion introuvable");
  edit(html.slice(loginStart,loginEnd), '  $("#app").innerHTML = epsLoginView290(err);\n');
  const begin='    const id = $("#t").value.trim(); let em =';
  edit(begin, '    const submit=$("#lf button[type=submit]"); if(submit.disabled || submit.closest(\'[aria-busy="true"]\'))return;\n    const restore=epsWait290(submit,"Connexion…");\n    try {\n'+begin);
  const end='    start();\n  };\n}';
  edit(end,'    await start();\n    } catch { toast("Connexion impossible. Vérifiez votre réseau et réessayez."); } finally { restore(); }\n  };\n}');
  // Never restore a previously cached identity on a different profile.
  edit('if (["shift","presd","tach"].includes(NAV)) delete VC[NAV]', 'if (["shift","presd","tach","prof"].includes(NAV)) delete VC[NAV]');
  edit('VC[ref] = h; if (!["shift","presd","tach"].includes(ref)', 'if(ref!=="prof") VC[ref] = h; if (!["shift","presd","tach","prof"].includes(ref)');
  edit('mn.innerHTML = backBar() + h; post(mn);', 'mn.innerHTML = backBar() + h; post(mn); if(ref==="prof")epsMountKeys292(mn.querySelector("#epsKeysProfile"),UID); if(ref==="prof" && epsPrevious290?.uid===UID && !epsPrevious290.shown && epsOwner290(UID) && !$("#md.on")){ const btn=mn.querySelector(".accountRow290[data-provider=google]"); if(btn){epsPrevious290.shown=true;epsLink289(btn);} }');
  edit(client, code + '\n' + client.slice(0,-2) + ', {auth:{flowType:"pkce",detectSessionInUrl:false}});');
  const password = '  $("#lf").onsubmit = async e => {';
  edit(password, '  epsLogin289($("#mdpo"));\n'+password);
  const profile = '    + (!PF.m ? await tsCarte().catch(() => "") : "")';
  edit(profile, '    + (!PF.m && !ME0 ? await epsAccount289().catch(() => "") : "")\n'+profile);
  edit('async function start() {','async function start(passkeyUid=null) {');
  const entry = '  const { data: { session } } = await sb.auth.getSession(); __mk("session");';
  edit(entry, `  const social = await epsReturn289();
  if (social?.failed) return pageLogin(social.failed);
  if (social?.linked) { NAV = "prof"; NAVH = []; NAVY=0; PF = null; }
${entry}
  if ((passkeyUid && passkeyUid !== session?.user.id) || (social?.uid && social.uid !== session?.user.id)) return pageLogin("Votre session a changé. Reconnectez-vous.");`);
  const cache = '  if (pc && pc.actif && !pc.must_change) {';
  edit(cache,cache.replace('if (pc','if (!passkeyUid && !social && pc'));
  const start = '\nstart();\n';
  edit(start, '\nACT.epsLink289 = epsLink289; ACT.epsDismiss290=b=>{epsNotice290=null;b.closest(".notice290")?.remove()};\nstart();\n');
  return html;
}
