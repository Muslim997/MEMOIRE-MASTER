import api from './api';

/* ═══════════════════════════ AUTH SERVICE :4001 ═══════════════════════════ */
export const authService = {

  loginProducteur: (data) =>
    api.post('/auth/login', {
      email: data.email,
      motDePasse: data.password
    }),

  loginAdmin: (data) =>
    api.post("/auth/login", {
        email: data.email,
        motDePasse: data.password
    }),

  register: (data) =>
  api.post('/auth/register', {
    nom: data.nom,
    email: data.email,
    motDePasse: data.motDePasse,
    role: "PRODUCTEUR"
  }),

  me: () => api.get('/auth/me'),

  logout: () => api.post('/auth/logout')

};

/* ═══════════════════════════ CLIMAT SERVICE :4002 ════════════════════════
   Variables : Température, Vent, ETP, Hygrométrie sol
   NB : PAS de pluviométrie — culture oignon = saison sèche
   ════════════════════════════════════════════════════════════════════════ */
export const climatService = {
  getCurrent:          (zone)        => api.get(`/climat/current?zone=${zone}`),
  getForecast7j:       (zone)        => api.get(`/climat/forecast?zone=${zone}&days=7`),
  getETP:              (zone)        => api.get(`/climat/etp?zone=${zone}`),
  getHygroSol:         (parcelleId)  => api.get(`/climat/hygro-sol/${parcelleId}`),
  getStressHydrique:   (parcelleId)  => api.get(`/climat/stress-hydrique/${parcelleId}`),
  getPlanIrrigation:   (parcelleId)  => api.get(`/climat/plan-irrigation/${parcelleId}`),
  getHistoTemp:        (zone, jours) => api.get(`/climat/historique/temperature?zone=${zone}&jours=${jours||30}`),
  getHistoETP:         (zone, jours) => api.get(`/climat/historique/etp?zone=${zone}&jours=${jours||30}`),
  getHistoHygro:       (pid, jours)  => api.get(`/climat/historique/hygro-sol/${pid}?jours=${jours||30}`),
};

/* ═══════════════════════════ AI/ML SERVICE :4003 ═════════════════════════ */
export const aiService = {
  getRecommandations:  (userId) => api.get(`/ai/recommandations/${userId}`),
  markApplied:         (id, d)  => api.post(`/ai/recommandations/${id}/apply`, d),
  markIgnored:         (id)     => api.patch(`/ai/recommandations/${id}/ignore`),
  getPrevisionRendement:(pid)   => api.get(`/ai/prevision/rendement/${pid}`),
  getSemisOptimal:     (pid)    => api.get(`/ai/prevision/semis-optimal/${pid}`),
  getProfilZone:       (zone)   => api.get(`/ai/clustering/profil-zone?zone=${zone}`),
  getBesoinIrrigation: (pid)    => api.get(`/ai/irrigation/besoin/${pid}`),
};

/* ═══════════════════════════ PARCELLE SERVICE :4003 ══════════════════════ */
export const parcelleService = {
  getMes:      ()       => api.get('/parcelles'),
  getOne:      (id)     => api.get(`/parcelles/${id}`),
  create:      (d)      => api.post('/parcelles', d),
  update:      (id, d)  => api.put(`/parcelles/${id}`, d),
  delete:      (id)     => api.delete(`/parcelles/${id}`),
  getCycle:    (id)     => api.get(`/parcelles/${id}/cycle`),
  getBilanEau: (id)     => api.get(`/parcelles/${id}/bilan-eau`),
};

/* ═══════════════════════════ MARKET SERVICE :4004 ════════════════════════ */
export const marcheService = {
  getPrixActuels:  (culture='oignon') => api.get(`/marche/prix?culture=${culture}`),
  getHistoPrix:    (culture, mois=6)  => api.get(`/marche/historique?culture=${culture}&mois=${mois}`),
  getMarches:      ()                 => api.get('/marche/listes'),
  getRecommVente:  (pid)              => api.get(`/marche/recomm-vente/${pid}`),
  getStrategie:    (pid)              => api.get(`/marche/strategie/${pid}`),
};

/* ═══════════════════════════ ALERT SERVICE :4005 ═════════════════════════ */
export const alerteService = {
  getMes:       ()    => api.get('/alertes'),
  getActives:   ()    => api.get('/alertes/actives'),
  acquitter:    (id)  => api.patch(`/alertes/${id}/acquitter`),
  getHistorique:()    => api.get('/alertes/historique'),
};

/* ═══════════════════════════ ADMIN SERVICE :4001 ═════════════════════════ */
export const adminService = {
  getDashboard:    ()        => api.get('/admin/dashboard'),
  getStats:        ()        => api.get('/admin/stats'),
  getUsers:        (params)  => api.get('/admin/users', { params }),
  createUser:      (d)       => api.post('/admin/users', d),
  updateUser:      (id, d)   => api.put(`/admin/users/${id}`, d),
  deleteUser:      (id)      => api.delete(`/admin/users/${id}`),
  getRegles:       ()        => api.get('/admin/regles'),
  createRegle:     (d)       => api.post('/admin/regles', d),
  updateRegle:     (id, d)   => api.put(`/admin/regles/${id}`, d),
  toggleRegle:     (id)      => api.patch(`/admin/regles/${id}/toggle`),
  testerRegle:     (d)       => api.post('/admin/regles/tester', d),
  getRapports:     ()        => api.get('/admin/rapports'),
  genererRapport:  (d)       => api.post('/admin/rapports/generer', d),
  getSanteSysteme: ()        => api.get('/admin/sante'),
};
