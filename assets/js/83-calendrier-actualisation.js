/* ================= Calendrier d'actualisation et de paiement (France Travail) =================
   [mois, ouverture, premiers virements à partir du, clôture] — dates au format AAAA-MM-JJ.
   Source : calendrier publié par France Travail et service-public.fr (calendrier 2026, page du 19/12/2025).
   Le calendrier 2027 est publié en fin d'année : l'ajouter ici dès sa parution (veille réglementaire). */
(function () {
  'use strict';
  window.FT_ACTU_CAL = [
    ['Janvier 2026', '2026-01-28', '2026-02-03', '2026-02-15'],
    ['Février 2026', '2026-02-26', '2026-03-03', '2026-03-15'],
    ['Mars 2026', '2026-03-28', '2026-04-02', '2026-04-15'],
    ['Septembre 2026', '2026-09-28', '2026-10-01', '2026-10-15'],
    ['Octobre 2026', '2026-10-28', '2026-11-02', '2026-11-15'],
    ['Novembre 2026', '2026-11-28', '2026-12-01', '2026-12-15'],
    ['Décembre 2026', '2026-12-28', '2027-01-04', '2027-01-15']
  ];
  window.FT_ACTU_CAL_URL = 'https://www.francetravail.fr/candidat/vos-droits-et-demarches/vos-demarches-aupres-de-pole-emp/le-calendrier-des-paiements.html';
  const D = s => new Date(s + 'T12:00:00');
  const fr = s => D(s).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  /* périodes à venir ou en cours (clôture non passée) */
  window.ftActuUpcoming = function (now) {
    now = now || new Date(); const t0 = new Date(now); t0.setHours(0, 0, 0, 0);
    return window.FT_ACTU_CAL.filter(r => D(r[3]) >= t0).map(r => {
      const open = D(r[1]) <= now;
      return { mois: r[0], ouv: r[1], pay: r[2], clo: r[3], enCours: open, txt: 'Actualisation du ' + fr(r[1]) + ' au ' + fr(r[3]) + ' · virements à partir du ' + D(r[2]).toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric' }) };
    });
  };
})();
