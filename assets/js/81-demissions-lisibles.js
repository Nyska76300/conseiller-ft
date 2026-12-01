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
