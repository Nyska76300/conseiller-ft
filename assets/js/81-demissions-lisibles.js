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

/* ================= Démission : questions pour trouver le motif à privilégier =================
   Questions à choix et petites saisies (dates, jours travaillés) ; le résultat donne la fiche
   à privilégier, les fiches à vérifier aussi et les dates utiles (forclusion, réexamen). */
(function () {
  'use strict';
  if (typeof DEMISSION_MOTIFS === 'undefined') return;
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const R = (ids, note) => ({ res: ids, note: note || '' });
  const D = v => { if (!v) return null; const d = new Date(v + 'T12:00:00'); return isNaN(d) ? null : d; };
  const add = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
  const addM = (d, n) => { const x = new Date(d); x.setMonth(x.getMonth() + n); return x; };
  const fr = d => d ? d.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
  const num = v => { const n = parseFloat(String(v || '').replace(',', '.')); return isNaN(n) ? null : n; };
  let V = {};

  /* Nœuds : q (question), h (aide), o (choix : [libellé, suite]) ou f (champs) + go(valeurs) */
  const T = {
    start: { q: 'Quelques dates pour commencer', h: 'Elles servent à calculer la forclusion et la date de réexamen. Vous pouvez passer.',
      f: [['fin', 'Date de fin du contrat quitté', 'date'], ['deb', 'Date d’embauche dans cet emploi', 'date']], go: () => 'indem0' },
    indem0: { q: 'La personne était-elle déjà indemnisée (ARE en cours) quand elle a quitté cet emploi ?', o: [
      ['Oui, elle était indemnisée', 'indem'], ['Non', 'qui'], ['Je ne sais pas', 'qui']] },
    indem: { q: 'Sur l’emploi quitté pendant l’indemnisation', h: 'L’indemnisation est maintenue si moins de 88 jours ou 610 heures travaillés depuis l’ouverture des droits, ou si le contrat faisait moins de 6 jours travaillés ou moins de 17 heures par semaine.',
      f: [['jt', 'Jours travaillés depuis l’ouverture des droits', 'number'], ['ht', 'Ou heures travaillées', 'number'], ['hs', 'Heures par semaine du contrat quitté', 'number']],
      go: v => { const jt = num(v.jt), ht = num(v.ht), hs = num(v.hs);
        if ((jt != null && jt < 88) || (ht != null && ht < 610) || (hs != null && hs < 17) || (jt != null && jt < 6)) return R(['demission_pendant_indemnisation'], 'Indemnisation maintenue : ' + [jt != null && jt < 88 ? jt + ' jours travaillés (moins de 88)' : '', ht != null && ht < 610 ? ht + ' heures (moins de 610)' : '', hs != null && hs < 17 ? hs + ' h par semaine (moins de 17)' : ''].filter(Boolean).join(', ') + '.');
        if (jt == null && ht == null && hs == null) return 'qui';
        V.note0 = 'Seuils de maintien dépassés : la démission peut bloquer la poursuite des droits, sauf cas légitime.'; return 'qui'; } },
    qui: { q: 'Qui a mis fin au contrat ?', o: [
      ['Le salarié (démission, rupture de son essai, rupture anticipée de son CDD)', 'type'],
      ['L’employeur (licenciement, fin de CDD, rupture de l’essai par l’employeur)', R(['fin_cdd_mission', 'licenciement_personnel_simple', 'licenciement_eco'], 'Perte involontaire : ce n’est pas une démission.')],
      ['D’un commun accord (rupture conventionnelle)', R(['rupture_conventionnelle'])],
      ['Absence non justifiée (abandon de poste)', 'abandon'],
      ['Le salarié reproche des manquements à l’employeur (prise d’acte, juge saisi)', R(['prise_acte_resiliation', 'non_paiement_salaires', 'actes_delictueux'], 'Vérifier d’abord si un cas légitime s’applique (salaires impayés, acte délictueux).')]] },
    abandon: { q: 'L’employeur a-t-il mis le salarié en demeure de reprendre son poste ou de justifier son absence ?', h: 'Délai d’au moins 15 jours pour répondre.', o: [
      ['Oui, sans réponse ni motif légitime dans le délai', R(['abandon_poste'], 'Présomption de démission : pas de droit immédiat.')],
      ['Oui, mais le salarié a invoqué un motif légitime (santé, droit de retrait, grève, consigne illicite…)', R(['prise_acte_resiliation', 'abandon_poste'], 'La présomption peut être contestée devant le conseil de prud’hommes.')],
      ['Non, pas de mise en demeure', R(['licenciement_faute_simple_grave_lourde', 'abandon_poste'], 'Sans mise en demeure, l’employeur procède en général à un licenciement (faute) : droits ouverts.')]] },
    type: { q: 'Comment le contrat a-t-il pris fin ?', o: [
      ['Démission d’un CDI', 'raison'], ['Rupture de la période d’essai par le salarié', 'k'], ['Rupture anticipée d’un CDD par le salarié', 'k'],
      ['Démission d’un contrat d’insertion (IAE ou CUI)', 'insertion']] },
    k: { q: 'Avant cet emploi, y a-t-il eu une perte involontaire (licenciement, rupture conventionnelle, fin de CDD) sans inscription comme demandeur d’emploi entre les deux ?', o: [['Oui', 'k2'], ['Non', 'raison'], ['Je ne sais pas', 'k2']] },
    k2: { q: 'Durée de l’emploi quitté', h: 'Le cas k) s’applique si l’emploi a été quitté au cours ou au terme des 65 premiers jours travaillés.',
      f: [['jk', 'Jours travaillés sur cet emploi', 'number']],
      go: v => { const j = num(v.jk); if (j == null) return R(['clause_sauvegarde_65j', 'rupture_essai_salarie'], 'Vérifier le nombre de jours travaillés sur l’attestation employeur (65 au plus).');
        return j <= 65 ? R(['clause_sauvegarde_65j'], j + ' jours travaillés (65 au plus) : démission légitime, cas k).') : (V.note0 = j + ' jours travaillés : plus de 65, le cas k) ne s’applique pas.', 'raison'); } },
    insertion: { q: 'De quel contrat s’agit-il ?', o: [
      ['Contrat de l’IAE (chantier ou entreprise d’insertion, association intermédiaire, ETTI)', 'iae'], ['CUI-CIE ou CUI-CAE', 'cui']] },
    iae: { q: 'Le salarié est-il parti pour un nouvel emploi ou une formation ?', o: [['Oui', R(['contrat_insertion_iae'], 'Légitime, sans durée minimale (cas f).')], ['Non', 'raison']] },
    cui: { q: 'Pour quoi le salarié a-t-il quitté son CUI ?', o: [
      ['Un CDI', R(['contrat_insertion_cui'], 'Cas g).')], ['Un CDD d’au moins 6 mois', R(['contrat_insertion_cui'], 'Cas g).')], ['Une formation qualifiante', R(['contrat_insertion_cui'], 'Cas g).')],
      ['Un CDD de moins de 6 mois, ou autre', 'raison']] },
    raison: { q: 'Quelle est la raison principale du départ ?', o: [
      ['Un déménagement', 'demenag'], ['Un problème avec l’employeur ou au travail', 'pb'], ['Un nouvel emploi, une formation ou un projet', 'projet'],
      ['Raisons de santé', R(['demission_ordinaire', 'licenciement_inaptitude'], 'Démission non légitime. Pour l’avenir : orienter vers le médecin du travail (inaptitude) plutôt que la démission.')],
      ['Fin de congé maternité, d’adoption ou parental', 'apres'],
      ['Convenance personnelle ou autre', 'apres']] },
    demenag: { q: 'Pourquoi ce déménagement ?', o: [
      ['Suivre son conjoint (marié, pacsé ou concubin)', 'conj'], ['Mariage ou PACS', 'union'],
      ['Violences conjugales', 'viol'], ['Moins de 18 ans, suit ses parents', R(['mineur_parents'], 'Cas a).')],
      ['Majeur protégé, suit son tuteur, curateur ou mandataire', R(['majeur_protege'], 'Cas b).')],
      ['Enfant handicapé admis dans une structure éloignée', R(['enfant_handicape'], 'Cas e).')],
      ['Autre raison (achat, rapprochement familial…)', 'apres']] },
    conj: { q: 'Pourquoi le conjoint change-t-il de résidence ?', o: [
      ['Mutation, nouvel employeur, reprise d’emploi ou création d’activité', 'conj2'],
      ['Autre raison (retraite, convenance…)', 'apres']] },
    conj2: { q: 'Situation du couple et date', f: [['pc', 'Date de prise de poste du conjoint', 'date']],
      go: v => { const pc = D(v.pc), fin = D(V.fin); let n = 'Cas c). Inscription à l’agence du nouveau domicile ; preuve de vie commune (mariage, PACS ou concubinage).';
        if (pc && fin) { const ecart = Math.round(Math.abs(fin - pc) / 864e5); n += ' Écart entre la fin du contrat et la prise de poste du conjoint : ' + ecart + ' jours' + (ecart > 90 ? ' (écart important : vérifier le lien avec la démission).' : '.'); }
        return R(['suivi_conjoint'], n); } },
    union: { q: 'Date du mariage ou du PACS', h: 'Il faut moins de 2 mois entre la fin du contrat et l’union (avant ou après), et un changement de résidence.',
      f: [['du', 'Date du mariage ou du PACS', 'date']],
      go: v => { const u = D(v.du), fin = D(V.fin); if (!u || !fin) return R(['mariage_pacs'], 'Cas d) : contrôler l’écart de moins de 2 mois entre la fin du contrat et l’union.');
        const ok = fin >= addM(u, -2) && fin <= addM(u, 2); const j = Math.round(Math.abs(fin - u) / 864e5);
        return ok ? R(['mariage_pacs'], 'Écart de ' + j + ' jours : moins de 2 mois, cas d).') : R(['demission_ordinaire', 'mariage_pacs'], 'Écart de ' + j + ' jours : plus de 2 mois, le cas d) ne s’applique pas.'); } },
    viol: { q: 'Une plainte a-t-elle été déposée (ou une citation directe) ?', o: [
      ['Oui, et le salarié change de résidence', R(['violences_conjugales'], 'Cas j) : pas de préavis à effectuer.')], ['Non, pas encore', R(['violences_conjugales'], 'Le cas j) exige une plainte : l’orienter vers le dépôt de plainte (et le 3919).')]] },
    pb: { q: 'De quel problème s’agit-il ?', o: [
      ['Salaires non payés', 'salaires'],
      ['Harcèlement, violence ou autre acte délictueux au travail', 'plainte'],
      ['Journaliste : clause de conscience ou cession du journal', 'journ'],
      ['Assistant(e) maternel(le) : l’employeur refuse de faire vacciner l’enfant', R(['assistant_maternel_vaccin'], 'Cas q) : lettre de démission ou attestation sur l’honneur mentionnant ce motif.')],
      ['Contrat de couple : le conjoint a été licencié ou a quitté son emploi', R(['contrat_couple_indivisible'], 'Cas m).')],
      ['Désaccord, conditions de travail, autre', R(['prise_acte_resiliation', 'demission_ordinaire'], 'Sans cas légitime, seule une décision du juge (prise d’acte, résiliation) peut changer la nature de la rupture.')]] },
    journ: { q: 'L’indemnité de licenciement prévue pour les journalistes a-t-elle été versée ?', o: [
      ['Oui', R(['clause_conscience_journaliste'], 'Cas n).')], ['Non', R(['clause_conscience_journaliste', 'demission_ordinaire'], 'Le cas n) exige que l’indemnité ait été effectivement versée.')]] },
    salaires: { q: 'Une ordonnance de référé (prud’hommes) a-t-elle accordé une provision sur les salaires ?', o: [
      ['Oui', R(['non_paiement_salaires'], 'Cas h).')], ['Non, pas encore', R(['non_paiement_salaires', 'prise_acte_resiliation'], 'Le cas h) exige l’ordonnance de référé : orienter vers le conseil de prud’hommes.')]] },
    plainte: { q: 'Une plainte a-t-elle été déposée auprès du procureur (ou en gendarmerie, au commissariat) ?', o: [
      ['Oui', R(['actes_delictueux'], 'Cas i).')], ['Non', R(['actes_delictueux', 'demission_ordinaire'], 'Sans plainte, la démission n’est pas légitime : l’inviter à porter plainte.')]] },
    projet: { q: 'Quel est le projet ?', o: [
      ['Un CDI, auquel l’employeur a mis fin rapidement', 'l'],
      ['Un service civique ou un volontariat', 'volont'],
      ['Créer ou reprendre une entreprise', 'crea'],
      ['Une reconversion ou une création préparée avant la démission (Transitions Pro)', 'reconv'],
      ['Une mobilité volontaire sécurisée', R(['mobilite_volontaire_securisee'])],
      ['Un autre emploi ou projet', 'apres']] },
    l: { q: 'Le CDI rompu par l’employeur', h: 'Cas l) : 3 ans d’affiliation continue avant la démission, et fin du CDI par l’employeur dans les 65 premiers jours travaillés.',
      f: [['aff', 'Affiliation continue avant la démission (années)', 'number'], ['jl', 'Jours travaillés dans le nouveau CDI', 'number']],
      go: v => { const a = num(v.aff), j = num(v.jl);
        if (a != null && a < 3) { V.note0 = a + ' an(s) d’affiliation continue : moins de 3, le cas l) ne s’applique pas.'; return 'apres'; }
        if (j != null && j > 65) { V.note0 = j + ' jours dans le CDI : plus de 65, le cas l) ne s’applique pas. La fin du CDI par l’employeur est en revanche une perte involontaire.'; return R(['fin_cdd_mission', 'rattrapage_65j'], V.note0 + ' Vérifier les 65 jours ou 455 heures depuis la démission.'); }
        return R(['clause_sauvegarde_3ans'], 'Démission légitime (cas l)' + (j != null ? ' : ' + j + ' jours travaillés dans le CDI.' : ' : contrôler les 65 jours travaillés.')); } },
    volont: { q: 'Quel engagement ?', o: [
      ['Service civique', R(['service_civique_volontariat'], 'Cas o) : pas de durée minimale.')],
      ['Volontariat de solidarité internationale (VSI) d’au moins 1 an', R(['service_civique_volontariat'], 'Cas o) : l’interruption avant un an ne remet pas en cause la démission légitime.')],
      ['VSI de moins d’un an, ou autre volontariat', R(['demission_ordinaire', 'service_civique_volontariat'], 'Le cas o) exige une mission de VSI d’au moins un an.')]] },
    crea: { q: 'Où en est l’entreprise ?', o: [
      ['Immatriculée, puis activité arrêtée pour des raisons indépendantes de la volonté du créateur', 'crea2'],
      ['Toujours en activité', R(['demission_ordinaire'], 'Pas d’ARE au titre de la démission tant que l’activité continue ; voir l’ARCE ou le maintien si des droits existent par ailleurs.')],
      ['Arrêtée par choix', R(['demission_ordinaire'], 'Une cessation volontaire ne permet pas le cas p).')]] },
    crea2: { q: 'La personne a-t-elle été indemnisée (ARE) après sa démission, avant de créer ?', o: [
      ['Non', R(['echec_creation_entreprise'], 'Cas p) : justificatifs d’immatriculation et des difficultés (attestation comptable, liquidation…).')],
      ['Oui', R(['echec_creation_entreprise', 'demission_ordinaire'], 'Le cas p) suppose qu’aucune ARE n’ait été versée après la démission : vérifier le dossier.')]] },
    reconv: { q: 'L’attestation de la commission (Transitions Pro) a-t-elle été obtenue AVANT la démission ?', o: [
      ['Oui', R(['reconversion_transitions_pro'], 'Inscription dans les 6 mois suivant l’attestation ; 1 300 jours travaillés sur 60 mois.')],
      ['Non, ou démission déjà donnée', R(['demission_ordinaire', 'reconversion_transitions_pro'], 'L’attestation doit précéder la démission : sinon, démission non légitime.')]] },
    apres: { q: 'Aucun cas légitime ne correspond. Depuis la démission, la personne a-t-elle retravaillé ?',
      f: [['j65', 'Jours travaillés depuis la démission', 'number'], ['h455', 'Ou heures travaillées', 'number']],
      o: [['La démission concernait un emploi plus ancien que le dernier', R(['demission_emploi_anterieur'])]],
      go: v => { const j = num(v.j65), h = num(v.h455);
        if ((j != null && j >= 65) || (h != null && h >= 455)) return R(['rattrapage_65j'], (j != null && j >= 65 ? j + ' jours' : h + ' heures') + ' depuis la démission : la démission n’est plus un obstacle si la dernière fin de contrat est involontaire.');
        return R(['reexamen_ipr_122j', 'demission_ordinaire'], 'Démission non légitime' + (j != null || h != null ? ' (' + (j != null ? j + ' jours' : h + ' heures') + ' depuis : moins de 65 jours ou 455 heures)' : '') + '. Réexamen possible par l’instance paritaire après 121 jours de chômage non indemnisé.'); } }
  };

  let path = ['start'], result = null;
  const motif = id => DEMISSION_MOTIFS.find(m => m.id === id);

  function datesHtml() {
    const fin = D(V.fin), deb = D(V.deb), out = [];
    if (deb && fin && fin >= deb) out.push(['Durée du contrat quitté', Math.round((fin - deb) / 864e5) + 1 + ' jours calendaires']);
    if (fin) {
      const forc = addM(fin, 12), today = new Date();
      out.push(['Fin du contrat', fr(fin)]);
      out.push(['Limite pour s’inscrire et demander l’ARE (12 mois)', fr(forc) + (today > forc ? ' — dépassée' : '')]);
      if (result && result.res.indexOf('reexamen_ipr_122j') >= 0) out.push(['Réexamen par l’instance paritaire possible à partir du', fr(add(fin, 122)) + ' (122e jour, si pas de droit ouvert entre-temps)']);
    }
    return out.length ? '<dl class="dmq-dates">' + out.map(x => '<dt>' + esc(x[0]) + '</dt><dd>' + esc(x[1]) + '</dd>').join('') + '</dl>' : '';
  }

  function render() {
    const box = document.getElementById('dm-quiz-body'); if (!box) return;
    const node = T[path[path.length - 1]];
    const nav = '<div class="dmq-nav">' + (path.length > 1 || result ? '<button type="button" data-back>← Retour</button>' : '') + '<button type="button" data-reset>Recommencer</button></div>';
    if (result) {
      box.innerHTML = '<div class="dmq-res"><b>Motif à privilégier</b>' + (V.note0 ? '<p class="dmq-warn">' + esc(V.note0) + '</p>' : '') + (result.note ? '<p>' + esc(result.note) + '</p>' : '') +
        result.res.map((id, i) => { const m = motif(id); if (!m) return ''; const lab = m.num ? 'Démission légitime n° ' + m.num + ' · cas ' + m.letter + ')' : esc(m.tag); return '<button type="button" class="dmq-pick' + (i ? ' alt' : '') + '" data-go="' + esc(id) + '"><small>' + (i ? 'À vérifier aussi · ' : '') + lab + '</small>' + esc(String(m.title).replace(/^(Démission|Voie de recours|Voie de rattrapage|Licenciement)\s*:\s*/i, '')) + '</button>'; }).join('') +
        datesHtml() + '</div>' + nav;
      return;
    }
    let h = '<div class="dmq-steps">Question ' + path.length + '</div><p class="dmq-q">' + esc(node.q) + '</p>' + (node.h ? '<p class="dmq-h">' + esc(node.h) + '</p>' : '');
    if (node.f) {
      h += '<form class="dmq-form" novalidate>' + node.f.map(f => '<label><span>' + esc(f[1]) + '</span><input name="' + f[0] + '" type="' + (f[2] === 'number' ? 'text' : 'date') + '"' + (f[2] === 'number' ? ' inputmode="decimal" placeholder="ex. 60"' : '') + ' value="' + esc(V[f[0]] || '') + '"></label>').join('') +
        '<div class="dmq-fa"><button type="submit" class="dmq-ok">Continuer</button><button type="button" data-skip>Je ne sais pas / passer</button></div></form>';
    }
    if (node.o) h += '<div class="dmq-opts">' + node.o.map((o, i) => '<button type="button" data-o="' + i + '">' + esc(o[0]) + '</button>').join('') + '</div>';
    box.innerHTML = h + nav;
  }
  function step(next) { if (typeof next === 'string') path.push(next); else result = next; render(); }

  function mount() {
    const chips = document.getElementById('demission-category-chips');
    if (!chips || document.getElementById('dm-quiz')) return;
    const d = document.createElement('details'); d.id = 'dm-quiz'; d.className = 'dm-quiz';
    d.innerHTML = '<summary><span class="dmq-ic" aria-hidden="true">?</span><span><b>Trouver le bon motif</b><small>Questions et dates pour savoir quel cas privilégier</small></span></summary><div id="dm-quiz-body"></div>';
    chips.parentNode.insertBefore(d, chips);
    d.addEventListener('toggle', () => { if (d.open) render(); });
    d.addEventListener('submit', e => {
      e.preventDefault(); const node = T[path[path.length - 1]];
      new FormData(e.target).forEach((v, k) => { V[k] = String(v).trim(); });
      step(node.go(V));
    });
    d.addEventListener('click', e => {
      const t = e.target.closest('button'); if (!t || t.type === 'submit') return;
      const node = T[path[path.length - 1]];
      if (t.dataset.o != null) step(node.o[+t.dataset.o][1]);
      else if (t.hasAttribute('data-skip')) { node.f.forEach(f => { delete V[f[0]]; }); step(node.go(V)); }
      else if (t.hasAttribute('data-back')) { if (result) result = null; else if (path.length > 1) path.pop(); render(); }
      else if (t.hasAttribute('data-reset')) { path = ['start']; result = null; V = {}; render(); }
      else if (t.dataset.go) {
        try { selectDemissionCategory('all'); selectDemissionMotif(t.dataset.go); } catch (er) {}
        const pane = document.getElementById('demission-detail-pane'); if (pane) pane.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
    render();
  }
  window.ftDemissionQuiz = () => { mount(); const d = document.getElementById('dm-quiz'); if (d) { d.open = true; d.scrollIntoView({ behavior: 'smooth', block: 'start' }); } };
  /* contrôle : l'arbre ne renvoie que vers des questions et des fiches existantes */
  window.FT_DM_TREE_CHECK = () => { const bad = []; Object.keys(T).forEach(k => (T[k].o || []).forEach(o => { const v = o[1]; if (typeof v === 'string') { if (!T[v]) bad.push(k + '→' + v); } else v.res.forEach(id => { if (!motif(id)) bad.push(k + '→' + id); }); })); return bad; };
  window.FT_DM_TREE_RUN = (id, vals) => { V = Object.assign({}, vals || {}); return T[id].go(V); };
  const rc = window.renderDemissionCategories;
  window.renderDemissionCategories = function () { const r = rc.apply(this, arguments); mount(); return r; };
  mount();
})();
