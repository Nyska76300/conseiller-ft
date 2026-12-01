/* ================= Thème classique : sous-onglets (barre de rubrique) bien visibles =================
   Chaque onglet prend la couleur de son outil (même palette que le style institutionnel). */
(function () {
  'use strict';
  const C = window.FT_TOOLC || {};
  const css = Object.keys(C).map(k => '.hub-bar .hub-tab[data-t="' + String(k).replace(/"/g, '') + '"]{--tc:' + C[k] + '}').join('') +
    Object.keys(C).map(k => 'html:not(.ui-pro) #burger-tabs-list button[onclick="switchNavTab(\'' + String(k).replace(/["']/g, '') + '\')"]>div:first-child{color:' + C[k] + '!important}').join('') +
    'html:not(.ui-pro) #burger-tabs-list button[onclick="switchNavTab(\'home\')"]>div:first-child{color:#0a84ff!important}' +
    '.hub-bar[aria-label="Droits"]{--hc:#30b0c7}.hub-bar[aria-label^="ANS"]{--hc:#34c759}.hub-bar[aria-label^="Fin"]{--hc:#ff375f}.hub-bar[aria-label^="Situations"]{--hc:#ff9500}.hub-bar[aria-label^="Réf"]{--hc:#5e5ce6}';
  const st = document.createElement('style'); st.id = 'ft-hubtab-colors'; st.textContent = css; document.head.appendChild(st);
})();
