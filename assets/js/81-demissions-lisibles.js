/* ================= Référentiel des démissions lisible =================
   Les fiches sont rangées en 5 familles avec leur nombre : les 17 démissions légitimes
   (art. 2 § 2 a à q, numérotées 1 à 17), le projet professionnel, les voies de rattrapage
   et de maintien, les cas non légitimes ou particuliers, et les pertes involontaires d'emploi. */
(function () {
  'use strict';
  if (typeof DEMISSION_MOTIFS === 'undefined') return;

  const LEGIT = ['mineur_parents', 'majeur_protege', 'suivi_conjoint', 'mariage_pacs', 'enfant_handicape', 'contrat_insertion_iae', 'contrat_insertion_cui', 'non_paiement_salaires', 'actes_delictueux', 'violences_conjugales', 'clause_sauvegarde_65j', 'clause_sauvegarde_3ans', 'contrat_couple_indivisible', 'clause_conscience_journaliste', 'service_civique_volontariat', 'echec_creation_entreprise', 'assistant_maternel_vaccin'];
  const LETTERS = 'abcdefghijklmnopq';
  const RATT = ['rattrapage_65j', 'reexamen_ipr_122j', 'demission_pendant_indemnisation', 'reprise_apres_demission_radiation', 'demission_emploi_anterieur'];
  const GROUPS = [
    { k: 'legit', n: 'Démissions légitimes', d: 'Liste limitative de l’article 2 § 2 du règlement : la démission ouvre droit à l’ARE comme une perte involontaire.', c: '#16a34a' },
    { k: 'projet', n: 'Démission pour projet professionnel', d: 'Projet de reconversion ou de création attesté avant la démission.', c: '#0a84ff' },
    { k: 'ratt', n: 'Rattrapage et maintien des droits', d: 'Démission non légitime : voies pour ouvrir ou garder des droits.', c: '#af52de' },
    { k: 'non', n: 'Non légitime et cas particuliers', d: 'Départs volontaires sans droit immédiat, et situations à examiner.', c: '#e11d48' },
    { k: 'rupt', n: 'Licenciements et ruptures', d: 'Pertes involontaires d’emploi, pour comparaison.', c: '#64748b' }
  ];
  const G = {}; GROUPS.forEach(g => { G[g.k] = g; });

  function classify() {
    DEMISSION_MOTIFS.forEach(m => {
      const li = LEGIT.indexOf(m.id);
      if (li >= 0) { m.grp = 'legit'; m.num = li + 1; m.letter = LETTERS[li]; }
      else if (m.id === 'reconversion_transitions_pro') m.grp = 'projet';
      else if (RATT.indexOf(m.id) >= 0) m.grp = 'ratt';
      else if (m.category === 'Licenciements & Ruptures') m.grp = 'rupt';
      else m.grp = 'non';
    });
  }
  const order = m => GROUPS.findIndex(g => g.k === m.grp) * 100 + (m.num || 50);
  const count = k => DEMISSION_MOTIFS.filter(m => m.grp === k).length;
  const esc = s => (typeof escapeHtml === 'function' ? escapeHtml(String(s == null ? '' : s)) : String(s == null ? '' : s));

  let flt = 'all';

  window.renderDemissionCategories = function () {
    classify();
    const box = document.getElementById('demission-category-chips'); if (!box) return;
    const chips = [{ k: 'all', n: 'Tout', c: '#0a84ff' }].concat(GROUPS);
    box.innerHTML = chips.map(g => {
      const on = flt === g.k, nb = g.k === 'all' ? DEMISSION_MOTIFS.length : count(g.k);
      return '<button type="button" class="dm-chip' + (on ? ' on' : '') + '" style="--dm:' + g.c + '" onclick="selectDemissionCategory(\'' + g.k + '\')" aria-pressed="' + on + '">' + esc(g.n) + ' <b>' + nb + '</b></button>';
    }).join('');
  };
  window.selectDemissionCategory = function (k) {
    flt = G[k] || k === 'all' ? k : 'all';
    window.renderDemissionCategories();
    window.renderDemissionBubbles((document.getElementById('demission-search-input') || {}).value || '');
  };

  function card(m) {
    const sel = m.id === activeDemissionId, g = G[m.grp] || GROUPS[3];
    const num = m.grp === 'legit' ? '<span class="dm-num" title="Démission légitime n° ' + m.num + ' sur 17">' + m.num + '</span>' : '<span class="dm-dot" aria-hidden="true"></span>';
    const ref = m.grp === 'legit' ? 'Cas ' + m.letter + ') · ' + m.num + '/17' : esc(m.tag);
    return '<div role="button" tabindex="0" onclick="selectDemissionMotif(\'' + m.id + '\')" onkeydown="if(event.key===\'Enter\')selectDemissionMotif(\'' + m.id + '\')" class="dm-card' + (sel ? ' sel' : '') + '" style="--dm:' + g.c + '">' +
      num + '<div class="dm-txt"><div class="dm-ref">' + ref + '</div><h4>' + esc(String(m.title).replace(/^(Démission|Voie de recours|Voie de rattrapage|Licenciement)\s*:\s*/i, '')) + '</h4><p>' + esc(m.summary) + '</p></div></div>';
  }

  window.renderDemissionBubbles = function (searchQuery) {
    classify();
    const box = document.getElementById('demission-bubbles-container'), cnt = document.getElementById('demission-bubbles-count');
    if (!box) return;
    const q = String(searchQuery || '').toLowerCase().trim();
    const list = DEMISSION_MOTIFS.filter(m => (flt === 'all' || m.grp === flt) &&
      (!q || [m.title, m.summary, m.conditions, m.tag, m.category, m.letter ? 'cas ' + m.letter + ')' : ''].join(' ').toLowerCase().includes(q))).sort((a, b) => order(a) - order(b));
    if (cnt) cnt.textContent = list.length + ' fiche(s) · ' + count('legit') + ' démissions légitimes';
    box.classList.add('dm-list');
    if (!list.length) {
      box.innerHTML = '<div class="dm-empty">Aucune fiche ne correspond à « ' + esc(q) + ' ». <button type="button" onclick="clearDemissionSearch();selectDemissionCategory(\'all\')">Tout afficher</button></div>';
      return;
    }
    if (!list.some(m => m.id === activeDemissionId)) activeDemissionId = list[0].id;
    let html = '', cur = null;
    list.forEach(m => {
      if (m.grp !== cur) {
        cur = m.grp; const g = G[cur], nb = list.filter(x => x.grp === cur).length;
        html += '<div class="dm-head" style="--dm:' + g.c + '"><b>' + esc(g.n) + '</b><span>' + (cur === 'legit' && nb === 17 ? '17 cas' : nb + ' fiche' + (nb > 1 ? 's' : '')) + '</span><small>' + esc(g.d) + '</small></div>';
      }
      html += card(m);
    });
    box.innerHTML = html;
  };

  /* le détail affiche aussi le numéro du cas */
  const rd = window.renderDemissionDetail;
  if (typeof rd === 'function') {
    window.renderDemissionDetail = function () {
      rd.apply(this, arguments);
      const m = DEMISSION_MOTIFS.find(x => x.id === activeDemissionId);
      const det = document.getElementById('demission-detail-pane');
      if (!m || !det || det.querySelector('.dm-det-ref')) return;
      const g = G[m.grp]; if (!g) return;
      const d = document.createElement('div'); d.className = 'dm-det-ref'; d.style.setProperty('--dm', g.c);
      d.textContent = m.grp === 'legit' ? 'Démission légitime n° ' + m.num + ' sur 17 · article 2 § 2 ' + m.letter + ')' : g.n;
      det.insertBefore(d, det.firstChild);
    };
  }

  classify();
  if (document.getElementById('demission-bubbles-container') && document.getElementById('demission-bubbles-container').children.length) {
    try { window.renderDemissionCategories(); window.renderDemissionBubbles(); } catch (e) {}
  }
})();

/* ================= Démission : questions pour trouver le motif à privilégier ================= */
(function () {
  'use strict';
  if (typeof DEMISSION_MOTIFS === 'undefined') return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const R = (ids, note) => ({ res: ids, note: note || '' });
  /* Arbre de décision : chaque réponse mène à une autre question ou à une ou plusieurs fiches */
  const T = {
    start: { q: 'La personne était-elle déjà indemnisée (ARE en cours) quand elle a quitté cet emploi ?', o: [
      ['Oui, elle était indemnisée', 'indem'], ['Non', 'qui'], ['Je ne sais pas', 'qui']] },
    indem: { q: 'L’emploi quitté remplit-il l’une de ces conditions ?', h: 'Moins de 88 jours ou 610 heures travaillés depuis l’ouverture des droits, contrat de moins de 6 jours travaillés (8 jours calendaires) ou de moins de 17 heures par semaine.', o: [
      ['Oui, au moins une', R(['demission_pendant_indemnisation'], 'L’indemnisation est maintenue : la démission ne fait pas obstacle.')],
      ['Non, aucune', 'qui']] },
    qui: { q: 'Qui a mis fin au contrat ?', o: [
      ['Le salarié (démission, rupture de son essai, rupture anticipée de son CDD)', 'type'],
      ['L’employeur (licenciement, fin de CDD, rupture de l’essai par l’employeur)', R(['fin_cdd_mission', 'licenciement_personnel_simple', 'licenciement_eco'], 'Perte involontaire : ce n’est pas une démission.')],
      ['D’un commun accord (rupture conventionnelle)', R(['rupture_conventionnelle'])],
      ['Absence non justifiée (abandon de poste)', R(['abandon_poste'])],
      ['Le salarié reproche des manquements à l’employeur (prise d’acte, juge saisi)', R(['prise_acte_resiliation', 'non_paiement_salaires', 'actes_delictueux'], 'Vérifier d’abord si un cas légitime s’applique (salaires impayés, acte délictueux).')]] },
    type: { q: 'Comment le contrat a-t-il pris fin ?', o: [
      ['Démission d’un CDI', 'raison'], ['Rupture de la période d’essai par le salarié', 'essai'], ['Rupture anticipée d’un CDD par le salarié', 'essai'],
      ['Démission d’un contrat d’insertion (IAE ou CUI)', 'insertion']] },
    essai: { q: 'Cet emploi avait-il été repris après une perte involontaire (licenciement, rupture conventionnelle, fin de CDD) sans inscription entre les deux, et quitté dans les 65 premiers jours travaillés ?', o: [
      ['Oui', R(['clause_sauvegarde_65j'], 'Démission légitime (cas k).')], ['Non', 'raison']] },
    insertion: { q: 'De quel contrat s’agit-il ?', o: [
      ['Contrat de l’IAE (chantier ou entreprise d’insertion, association intermédiaire, ETTI)', R(['contrat_insertion_iae'], 'Légitime pour tout nouvel emploi ou une formation (cas f).')],
      ['CUI-CIE ou CUI-CAE', 'cui']] },
    cui: { q: 'Le départ du CUI est-il pour un CDI, un CDD d’au moins 6 mois ou une formation qualifiante ?', o: [
      ['Oui', R(['contrat_insertion_cui'], 'Démission légitime (cas g).')], ['Non', 'raison']] },
    raison: { q: 'Quelle est la raison principale du départ ?', o: [
      ['Un déménagement', 'demenag'], ['Un problème avec l’employeur ou au travail', 'pb'], ['Un nouvel emploi, une formation ou un projet', 'projet'],
      ['Raisons de santé', R(['demission_ordinaire', 'licenciement_inaptitude'], 'Démission non légitime. Pour l’avenir : orienter vers le médecin du travail (inaptitude) plutôt que la démission.')],
      ['Convenance personnelle ou autre', 'apres']] },
    demenag: { q: 'Pourquoi ce déménagement ?', o: [
      ['Suivre son conjoint (marié, pacsé ou concubin) qui part pour un nouvel emploi', R(['suivi_conjoint'], 'Cas c). Inscription à l’agence du nouveau domicile.')],
      ['Mariage ou PACS (moins de 2 mois entre la fin du contrat et l’union)', R(['mariage_pacs'], 'Cas d).')],
      ['Violences conjugales (plainte déposée)', R(['violences_conjugales'], 'Cas j).')],
      ['Moins de 18 ans, suit ses parents', R(['mineur_parents'], 'Cas a).')],
      ['Majeur protégé, suit son tuteur ou curateur', R(['majeur_protege'], 'Cas b).')],
      ['Enfant handicapé admis dans une structure éloignée', R(['enfant_handicape'], 'Cas e).')],
      ['Autre raison (achat, rapprochement familial…)', 'apres']] },
    pb: { q: 'De quel problème s’agit-il ?', o: [
      ['Salaires non payés', 'salaires'],
      ['Harcèlement, violence ou autre acte délictueux au travail', 'plainte'],
      ['Journaliste : clause de conscience ou cession du journal', R(['clause_conscience_journaliste'], 'Cas n) : l’indemnité de licenciement doit avoir été versée.')],
      ['Assistant(e) maternel(le) : l’employeur refuse de faire vacciner l’enfant', R(['assistant_maternel_vaccin'], 'Cas q).')],
      ['Contrat de couple : le conjoint a été licencié ou a quitté son emploi', R(['contrat_couple_indivisible'], 'Cas m).')],
      ['Désaccord, conditions de travail, autre', R(['prise_acte_resiliation', 'demission_ordinaire'], 'Sans cas légitime, seule une décision du juge (prise d’acte, résiliation) peut changer la nature de la rupture.')]] },
    salaires: { q: 'Une ordonnance de référé (prud’hommes) a-t-elle accordé une provision sur les salaires ?', o: [
      ['Oui', R(['non_paiement_salaires'], 'Cas h).')], ['Non, pas encore', R(['non_paiement_salaires', 'prise_acte_resiliation'], 'Le cas h) exige l’ordonnance de référé : orienter vers le conseil de prud’hommes.')]] },
    plainte: { q: 'Une plainte a-t-elle été déposée auprès du procureur (ou en gendarmerie, au commissariat) ?', o: [
      ['Oui', R(['actes_delictueux'], 'Cas i).')], ['Non', R(['actes_delictueux', 'demission_ordinaire'], 'Sans plainte, la démission n’est pas légitime : l’inviter à porter plainte.')]] },
    projet: { q: 'Quel est le projet ?', o: [
      ['Un CDI, et l’employeur y a mis fin dans les 65 premiers jours travaillés', 'cdi'],
      ['Un service civique ou un volontariat de solidarité internationale (VSI) d’au moins 1 an', R(['service_civique_volontariat'], 'Cas o).')],
      ['Créer ou reprendre une entreprise, qui a cessé son activité', R(['echec_creation_entreprise'], 'Cas p) : cessation indépendante de la volonté du créateur.')],
      ['Une reconversion ou une création préparée avant la démission (Transitions Pro)', R(['reconversion_transitions_pro'], 'L’attestation doit être obtenue AVANT la démission.')],
      ['Une mobilité volontaire sécurisée', R(['mobilite_volontaire_securisee'])],
      ['Un autre emploi ou projet', 'apres']] },
    cdi: { q: 'La personne justifiait-elle de 3 ans d’affiliation continue avant de démissionner ?', o: [
      ['Oui', R(['clause_sauvegarde_3ans'], 'Démission légitime (cas l).')], ['Non', 'apres']] },
    apres: { q: 'Aucun cas légitime ne correspond. Depuis la démission, la personne a-t-elle retravaillé ?', o: [
      ['Oui, au moins 65 jours ou 455 heures, avec une fin de contrat involontaire', R(['rattrapage_65j'], 'La démission n’est plus un obstacle.')],
      ['Non, ou moins que cela', R(['reexamen_ipr_122j', 'demission_ordinaire'], 'Démission non légitime : réexamen possible par l’instance paritaire après 121 jours de chômage non indemnisé.')],
      ['La démission concernait un emploi plus ancien que le dernier', R(['demission_emploi_anterieur'])]] }
  };

  let path = ['start'], result = null;
  const motif = id => DEMISSION_MOTIFS.find(m => m.id === id);

  function render() {
    const box = document.getElementById('dm-quiz-body'); if (!box) return;
    const node = T[path[path.length - 1]];
    const crumbs = path.length > 1 ? '<div class="dmq-steps">Question ' + path.length + '</div>' : '';
    if (result) {
      box.innerHTML = '<div class="dmq-res"><b>Motif à privilégier</b>' + (result.note ? '<p>' + esc(result.note) + '</p>' : '') +
        result.res.map((id, i) => { const m = motif(id); if (!m) return ''; const lab = m.num ? 'Démission légitime n° ' + m.num + ' · cas ' + m.letter + ')' : esc(m.tag); return '<button type="button" class="dmq-pick' + (i ? ' alt' : '') + '" data-go="' + esc(id) + '"><small>' + (i ? 'À vérifier aussi · ' : '') + lab + '</small>' + esc(String(m.title).replace(/^(Démission|Voie de recours|Voie de rattrapage|Licenciement)\s*:\s*/i, '')) + '</button>'; }).join('') +
        '</div><div class="dmq-nav"><button type="button" data-back>← Modifier la dernière réponse</button><button type="button" data-reset>Recommencer</button></div>';
      return;
    }
    box.innerHTML = crumbs + '<p class="dmq-q">' + esc(node.q) + '</p>' + (node.h ? '<p class="dmq-h">' + esc(node.h) + '</p>' : '') +
      '<div class="dmq-opts">' + node.o.map((o, i) => '<button type="button" data-o="' + i + '">' + esc(o[0]) + '</button>').join('') + '</div>' +
      (path.length > 1 ? '<div class="dmq-nav"><button type="button" data-back>← Retour</button><button type="button" data-reset>Recommencer</button></div>' : '');
  }

  function mount() {
    const chips = document.getElementById('demission-category-chips');
    if (!chips || document.getElementById('dm-quiz')) return;
    const d = document.createElement('details'); d.id = 'dm-quiz'; d.className = 'dm-quiz';
    d.innerHTML = '<summary><span class="dmq-ic" aria-hidden="true">?</span><span><b>Trouver le bon motif</b><small>Quelques questions pour savoir quel cas privilégier</small></span></summary><div id="dm-quiz-body"></div>';
    chips.parentNode.insertBefore(d, chips);
    d.addEventListener('toggle', () => { if (d.open) render(); });
    d.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.o != null) {
        const o = T[path[path.length - 1]].o[+t.dataset.o][1];
        if (typeof o === 'string') path.push(o); else result = o;
        render();
      } else if (t.hasAttribute('data-back')) { if (result) result = null; else if (path.length > 1) path.pop(); render(); }
      else if (t.hasAttribute('data-reset')) { path = ['start']; result = null; render(); }
      else if (t.dataset.go) {
        try { selectDemissionCategory('all'); selectDemissionMotif(t.dataset.go); } catch (er) {}
        const pane = document.getElementById('demission-detail-pane'); if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    render();
  }
  window.ftDemissionQuiz = () => { mount(); const d = document.getElementById('dm-quiz'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  /* l'arbre ne renvoie que vers des fiches existantes */
  window.FT_DM_TREE_CHECK = () => { const bad = []; Object.keys(T).forEach(k => T[k].o.forEach(o => { const v = o[1]; if (typeof v === 'string') { if (!T[v]) bad.push(k + '→' + v); } else v.res.forEach(id => { if (!motif(id)) bad.push(k + '→' + id); }); })); return bad; };
  const rc = window.renderDemissionCategories;
  window.renderDemissionCategories = function () { const r = rc.apply(this, arguments); mount(); return r; };
  mount();
})();
