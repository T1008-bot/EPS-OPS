// WebAuthn with Supabase Auth. Only the authenticator handles the local biometric or PIN.
const unpack = str => Uint8Array.from(atob(str.replace(/-/g,'+').replace(/_/g,'/')), c=>c.charCodeAt(0));
function pack(buffer) {
  let raw = '';
  for (const b of new Uint8Array(buffer)) raw += String.fromCharCode(b);
  return btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
}
function optionsFor(json, create) {
  const parser = create ? 'parseCreationOptionsFromJSON' : 'parseRequestOptionsFromJSON';
  if (typeof PublicKeyCredential[parser] === 'function') return PublicKeyCredential[parser](json);
  // Older mobile browsers predate WebAuthn's JSON conversion methods.
  const options = {...json, challenge:unpack(json.challenge)};
  if (create) options.user = {...json.user,id:unpack(json.user.id)};
  for (const field of ['excludeCredentials','allowCredentials']) {
    if (json[field]) options[field] = json[field].map(c=>({...c,id:unpack(c.id)}));
  }
  return options;
}
function serializeKey(key) {
  if (key.toJSON) return key.toJSON();
  const r=key.response, response={clientDataJSON:pack(r.clientDataJSON)};
  if (r.attestationObject) {
    response.attestationObject=pack(r.attestationObject);
    if (r.getTransports) response.transports=r.getTransports();
  } else {
    response.authenticatorData=pack(r.authenticatorData);
    response.signature=pack(r.signature);
    if (r.userHandle) response.userHandle=pack(r.userHandle);
  }
  return {id:key.id, type:key.type, rawId:pack(key.rawId), response,
    clientExtensionResults:key.getClientExtensionResults(), authenticatorAttachment:key.authenticatorAttachment || undefined};
}
export async function useKey(api, create, signal) {
  const flow=create?'registration':'authentication';
  const {options, challenge_id}=await api(flow+'/options');
  if (signal.aborted) throw new DOMException('Annulé','AbortError');
  if (!challenge_id || !options?.challenge || (create ? options.rp?.id : options.rpId)!==location.hostname) {
    throw Error('domain');
  }
  const publicKey=optionsFor(options,create);
  if (create) {
    publicKey.authenticatorSelection={...publicKey.authenticatorSelection,
      residentKey:'required', requireResidentKey:true, userVerification:'required'};
  } else publicKey.userVerification='required';
  const key=await navigator.credentials[create?'create':'get']({publicKey,signal});
  if (!key || signal.aborted) throw new DOMException('Annulé','AbortError');
  return api(flow+'/verify',{challenge_id, credential:serializeKey(key)});
}
function keyError(error) {
  if (['NotAllowedError','AbortError'].includes(error?.name)) return 'Vérification annulée ou clé indisponible. Vous pouvez réessayer.';
  if (error?.name==='InvalidStateError') return 'Une clé existe déjà dans ce gestionnaire. Choisissez-en un autre pour en ajouter une.';
  if (error?.name==='NotSupportedError') return 'Cet appareil ne prend pas en charge cette clé d’accès.';
  if (error?.message==='session') return 'Session non confirmée. Reconnectez-vous avec votre compte.';
  if (error?.message==='domain') return 'Cette clé n’est pas configurée pour ce site.';
  if (error?.message==='rate') return 'Trop de tentatives. Réessayez dans quelques minutes.';
  return 'Vérification impossible. Réessayez ou utilisez votre connexion habituelle.';
}
function item(tag,cls,text) {
  const node=document.createElement(tag);
  node.className=cls;
  if (text) node.textContent=text;
  return node;
}
const glyph={
 face:'M8 2.5H5A2.5 2.5 0 0 0 2.5 5v3m13.5-5.5h3A2.5 2.5 0 0 1 21.5 5v3M2.5 16v3A2.5 2.5 0 0 0 5 21.5h3m13.5-5.5v3a2.5 2.5 0 0 1-2.5 2.5h-3M7.7 8v2.3M16.3 8v2.3M12 8.2v4.1c0 .7-.45 1.1-1.2 1.1M8.1 15.8q3.9 3.3 7.8 0',
 finger:'M3.2 8.5A9.8 9.8 0 0 1 20.7 8M2.5 13.6l.25-2.1m18.65-.6q.3 1.5-.1 4.2M5 17.3c.8-1.6.7-3 .9-5.3a6.15 6.15 0 1 1 12.3.5q.1 3.7-1.2 7M7.5 20c1.6-3.2 1.4-4.9 1.6-7.6a2.95 2.95 0 0 1 5.9.1v1.3m-.23 2.9q-.4 2.9-1.5 4.8m-3.1.2q2.1-4.1 1.9-9.1',
 key:'M14 14a6 6 0 1 0-4-4L2 18v4h4v-3h3v-2h2l3-3ZM16.7 7.3l.1-.1'
};
function icon(name) {
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  el.setAttribute('viewBox','0 0 24 24'); el.setAttribute('aria-hidden','true');
  const p=document.createElementNS(el.namespaceURI,'path');
  p.setAttribute('d',glyph[name]); el.append(p);
  return el;
}
function button(text,cls,action) {
  const b=item('button',cls,text);
  b.type='button'; b.onclick=action;
  return b;
}
function keyLabel(key,index) {
  const name=key.friendly_name || 'Clé d’accès';
  const date=new Date(key.last_used_at || key.created_at);
  return [name+' · '+(index+1), Number.isFinite(+date)
    ? (key.last_used_at?'Utilisée le ':'Créée le ')+date.toLocaleDateString('fr-FR',{day:'2-digit',month:'2-digit',year:'numeric'})
    : 'Clé enregistrée'];
}
// One instance per rendered account. Never persist a credential, token or email here.
export function mountKeys(root,{api,profile,app,complete,logout}) {
  const ac=new AbortController();
  const supported=window.isSecureContext && !!window.PublicKeyCredential && !!navigator.credentials?.get && !!navigator.credentials?.create;
  const live=()=>root.isConnected && !ac.signal.aborted;
  const ios=/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  const android=/Android/i.test(navigator.userAgent);
  const symbol=ios?'face':android?'finger':'key';
  const title=ios?'Face ID ou Touch ID':android?'Utiliser mon empreinte':'Utiliser une clé d’accès';
  const note=item('div','pk-msg'); note.setAttribute('role','status');
  let busy=false, keys=[], dialog;
  function notify(text,bad=false) {
    note.textContent=text;
    note.classList.toggle('pk-bad',bad);
  }
  async function run(b,waiting,fn) {
    if (busy || !live()) return;
    busy=true;
    const old=b?.textContent;
    const row=b?.closest('.auth290') || root;
    const controls=[...row.querySelectorAll('button:enabled')];
    const stop=e=>e.preventDefault();
    row.addEventListener('submit',stop,true);
    controls.forEach(c=>c.disabled=true);
    const last=b?.lastChild;
    if (last?.nodeType===3) last.textContent=waiting;
    try { await fn(); }
    catch(e) {
      if (live()) {
        dialog?.close();
        const tip=profile?'':' Pour créer votre première clé, connectez-vous comme d’habitude puis ouvrez « Moyens de connexion ».';
        notify(keyError(e)+tip,true);
      }
    } finally {
      busy=false;
      if(last?.nodeType===3) last.textContent=old;
      controls.forEach(c=>c.disabled=false);
      row.removeEventListener('submit',stop,true);
    }
  }
  function panel(title,text,contents) {
    if (!live()) return;
    dialog?.close();
    dialog?.remove();
    dialog=item('dialog','pk-dialog');
    dialog.setAttribute('aria-label',title);
    dialog.oncancel=e=>{if (busy) e.preventDefault()};
    const h=item('h2','',title);
    dialog.append(h,item('p','',text),...contents);
    root.append(dialog);
    dialog.showModal();
  }
  const cancel=(label='Annuler')=>button(label,'pk-link',()=>dialog.close());
  function remove(key,label) {
    const confirm=button('Retirer la clé','pk-confirm pk-danger',()=>run(confirm,'Retrait…',async()=>{
      await api('delete',{id:key.id});
      if (!live()) return;
      keys=keys.filter(k=>k.id!==key.id);
      show('Clé retirée. Vos autres moyens de connexion restent disponibles.');
    }));
    panel('Retirer cette clé d’accès ?', '« '+label+' » ne donnera plus accès à '+app+' sur les appareils qui la partagent.',
      [item('p','pk-info','Votre session reste ouverte. La clé reste dans votre gestionnaire de mots de passe.'), confirm,button('Annuler','pk-link',manage)]);
  }
  function create() {
    const confirm=button('Créer la clé d’accès','pk-confirm',()=>run(confirm,'Vérification…',async()=>{
      const key=await useKey(api,true,ac.signal);
      if (!live()) return;
      if(!key?.id)throw Error('key');
      keys=[...keys.filter(k=>k.id!==key.id),key];
      show('Clé d’accès activée. Vous pouvez maintenant utiliser la connexion rapide.');
    }));
    panel(keys.length?'Ajouter une clé d’accès':'Activer la connexion rapide',
      'Créez une clé pour '+app+'. Confirmez avec votre visage, votre empreinte ou le code de votre appareil.',
      [item('p','pk-info','Utilisez un appareil personnel. Vos données biométriques restent sur votre appareil.'),confirm,cancel('Plus tard')]);
    dialog.querySelector('h2').before(icon(symbol));
  }
  function manage() {
    if (!keys.length) return create();
    const list=item('div','pk-list');
    keys.forEach((key,i)=>{
      const [label,detail]=keyLabel(key,i);
      const r=item('div','pk-entry'),desc=item('div','pk-text');
      desc.append(item('b','',label),item('small','',detail));
      const del=button('Retirer','pk-remove',()=>remove(key,label));
      del.setAttribute('aria-label','Retirer '+label);
      r.append(icon('key'),desc,del); list.append(r);
    });
    panel('Mes clés d’accès',app,[list,
      item('p','pk-info','Une même clé peut être synchronisée sur plusieurs appareils.'),
      ...(supported?[button('＋ Ajouter une clé','pk-confirm',create)]:[]),cancel('Fermer')]);
  }
  function show(message='') {
    if (!live()) return;
    dialog?.close();
    root.replaceChildren();
    if (!keys.length && !supported) return;
    const row=button('','pk-row',manage);
    const desc=item('span','pk-text');
    desc.append(item('b','','Connexion rapide'),item('small','',keys.length?
      (keys.length===1?'1 clé d’accès active':keys.length+' clés d’accès actives'):
      (ios?'Face ID, Touch ID ou code':android?'Empreinte ou code':'Clé d’accès personnelle')));
    row.append(icon(symbol),desc,item('strong','',keys.length?'Gérer ›':'Activer ›'));
    root.append(row,note);
    notify(message);
    if (keys.length && logout) {
      root.append(button('Tester la connexion rapide','pk-link pk-test',()=>{
        panel('Tester la connexion rapide','Déconnectez-vous pour essayer votre clé sur la page de connexion.',
          [button('Se déconnecter','pk-confirm',e=>run(e.currentTarget,'Déconnexion…',logout)),cancel()]);
      }));
    }
  }
  async function reload() {
    const list=await api('list');
    if(!Array.isArray(list)) throw Error('list');
    keys=list;show();
  }
  root.replaceChildren();
  if(profile) {
    reload().catch(()=>{
      if (!live()) return;
      root.append(button('Recharger mes clés d’accès','pk-link',e=>run(e.currentTarget,'Chargement…',reload)),note);
      notify('Liste des clés indisponible.',true);
    });
  } else if(supported){
    const sign=button(title,'pk-quick',()=>run(sign,'Vérification…',async()=>{
      notify('');
      const result=await useKey(api,false,ac.signal);
      if (live()) await complete(result);
    }));
    sign.prepend(icon(symbol)); root.append(sign,note);
  }
  return ()=>{ac.abort();dialog?.close();root.replaceChildren()};
}
