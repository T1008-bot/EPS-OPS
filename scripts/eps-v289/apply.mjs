import fs from 'node:fs';

export function apply289(html) {
  const edit = (source, replacement) => {
    if (!source || html.split(source).length !== 2) throw Error('Intégration connexion ambiguë');
    html = html.replace(source, () => replacement);
  };
  const client = html.match(/const sb = supabase\.createClient\("[^"]+", "[^"]+"\);/)?.[0];
  // Supabase JS 2.45 reads PKCE codes at construction even with detectSessionInUrl off.
  // Consume and scrub the callback first so only our guarded exchange runs.
  const code = fs.readFileSync(new URL('./auth.js',import.meta.url),'utf8');
  edit(client, code + '\n' + client.slice(0,-2) + ', {auth:{flowType:"pkce",detectSessionInUrl:false}});');
  const password = '  $("#lf").onsubmit = async e => {';
  edit(password, '  epsLogin289($("#mdpo"));\n'+password);
  const profile = '    + (!PF.m ? await tsCarte().catch(() => "") : "")';
  edit(profile, profile + '\n    + (!PF.m && !ME0 ? await epsAccount289().catch(() => "") : "")');
  const entry = '  const { data: { session } } = await sb.auth.getSession(); __mk("session");';
  edit(entry, `  const social = await epsReturn289();
  if (social?.failed) return pageLogin(social.failed);
  if (social?.linked) { NAV = "prof"; NAVH = []; PF = null; }
${entry}
  if (social?.uid && social.uid !== session?.user.id) return pageLogin("Votre session a changé. Reconnectez-vous.");`);
  const cache = '  if (pc && pc.actif && !pc.must_change) {';
  edit(cache,cache.replace('if (pc','if (!social && pc'));
  const start = '\nstart();\n';
  edit(start, '\nACT.epsLink289 = epsLink289;\nstart();\n');
  return html;
}
