// Panneau commun. Ni import Excel ni appel réseau avant l'ouverture explicite.
const conges369 = (() => {
  let loading, request = 0;

  function period(date = new Date()) {
    if (NAV === 'compta' && CPT === 'paie' && PAIE && !CPY)
      return {year: +PAIE.a, month: +PAIE.m};
    const d = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + (date.getUTCDate() > 25 ? 1 : 0), 1));
    return {year: d.getUTCFullYear(), month: d.getUTCMonth() + 1};
  }

  function canSee(source, mat) {
    if (!ME || !UID || VUE) return false;
    if (source === 'rh') return !!mat && !!FC?.vis && String(FC?.a?.matricule) === mat &&
      CGW.includes(ME.role);
    return cpRead339() && ntRouteOk('compta');
  }

  function button(label, source, value = '', name = '') {
    const mat = String(value ?? '').trim();
    if (!canSee(source, mat) || (source !== 'rh' && CPY)) return '';
    const title = source === 'row' ? 'Congés de ' + (name || mat) + ' · ' + label + ' j' : label;
    return '<button type="button" class="' + (source === 'row' ? 'lk cp369-cell' : 'btn') +
      '" data-a="leave369" data-entry="' + source + '" data-mat="' + E(mat) +
      '" aria-haspopup="dialog" aria-label="' + E(String(title)) + '">' + E(String(label)) + '</button>';
  }

  function cell(x) {
    const value = x.conges ?? '—';
    if (!x.matricule || !String(x.matricule).trim() || /^adm:/.test(x.cle || '')) return E(String(value));
    return button(value, 'row', x.matricule, x.nom) || E(String(value));
  }

  function load() {
    if (window.EPSLeave) return Promise.resolve(window.EPSLeave);
    if (!loading) loading = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = '/leave-panel.js?v=369-conges';
      script.async = true;
      script.onload = () => window.EPSLeave?.bind && window.EPSLeave?.open ? resolve(window.EPSLeave) : script.onerror();
      script.onerror = () => {
        script.remove();
        loading = null;
        reject(Error('Le module Congés est indisponible. Réessayez.'));
      };
      document.head.appendChild(script);
    });
    return loading;
  }

  async function open(source, mat = '', date = period()) {
    if (!canSee(source, mat)) return false;
    const seq = ++request, uid = UID, role = ME.role, entryNav = NAV;
    const current = () => request === seq && UID === uid && ME?.role === role && !VUE;
    const assertCurrent = () => { if (!current()) throw Error('Session modifiée. Rouvrez le dossier.'); };
    const payload = {year: date.year, month: date.month};
    if (mat) payload.mat = mat;
    if (source === 'checks') payload.mode = 'checks';
    const payroll = source !== 'rh' && source !== 'notice';
    if (payroll && (CPY || !cpVisible337())) return false;
    const id = payroll ? cpId337() : null;
    try {
      const [panel] = await Promise.all([load(), payroll ? cpIdle337() : null]);
      if (!current() || NAV !== entryNav || !canSee(source, mat)) return false;
      if (payroll && (id !== cpId337() || !cpVisible337() || cpError337)) {
        toast('Rechargez la période de paie avant de poursuivre.');
        return false;
      }
      panel.bind({
        context: () => ({year: date.year, month: date.month}),
        async call(action, p = {}) {
          assertCurrent();
          const {data, error} = await sb.rpc('conge_gestion', {p_action: action, p});
          assertCurrent();
          if (error) throw Error(error.message || 'Impossible de traiter ce congé.');
          return data;
        },
        async loadXLSX() {
          assertCurrent();
          await loadXLSX();
          assertCurrent();
          return window.XLSX;
        },
        async onSaved() {
          if (!current()) return;
          delete VC.compta;
          try { localStorage.removeItem('vc_compta_' + uid); } catch {}
          if (NAV !== 'compta' || CPT !== 'paie' || !PAIE) return;
          // Une régularisation peut concerner plusieurs mois.
          await cpIdle337();
          if (!current() || NAV !== 'compta' || CPT !== 'paie' || cpError337) return;
          cpRev337++;
          await draw(2);
        }
      });
      await panel.open(payload);
      return current();
    } catch (e) {
      if (current()) toast(e?.message || 'Ouverture des congés impossible.');
      return false;
    }
  }

  function reference(ref) {
    const m = /^conge:(20\d{2})-(0[1-9]|1[0-2]):([^:\u0000-\u001F]{1,60})$/u.exec(ref);
    if (!m || !m[3].trim() || m[3].trim() !== m[3]) return null;
    return {year: +m[1], month: +m[2], mat: m[3]};
  }

  return {button, cell, open, reference, period};
})();
ACT.leave369 = b => conges369.open(b.dataset.entry, b.dataset.mat);
