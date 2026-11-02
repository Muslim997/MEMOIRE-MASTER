import api from './api';

/* ── AUTH  →  /api/auth ── */
export const authService = {
  loginProducteur: (data) => api.post('/auth/login',    { email: data.email, motDePasse: data.password }),
  loginAdmin:      (data) => api.post('/auth/login',    { email: data.email, motDePasse: data.password }),
  register:        (data) => api.post('/auth/register', data),
  me:              ()     => api.get('/auth/me'),
  logout:          ()     => api.post('/auth/logout'),
};

/* ── CLIMAT  →  /api/climat ── */
export const climatService = {
  getCurrent:        (zone)    => api.get(`/climat/current?zone=${zone}`),
  getForecast7j:     (zone)    => api.get(`/climat/forecast?zone=${zone}&days=7`),
  getETP:            (zone)    => api.get(`/climat/etp?zone=${zone}`),
  getHygroSol:       (pid)     => api.get(`/climat/hygro-sol/${pid}`),
  getStressHydrique: (pid)     => api.get(`/climat/stress-hydrique/${pid}`),
  getPlanIrrigation: (pid)     => api.get(`/climat/plan-irrigation/${pid}`),
  getHistoTemp:      (zone, j) => api.get(`/climat/historique/temperature?zone=${zone}&jours=${j||30}`),
  getHistoETP:       (zone, j) => api.get(`/climat/historique/etp?zone=${zone}&jours=${j||30}`),
  getHistoHygro:     (pid, j)  => api.get(`/climat/historique/hygro-sol/${pid}?jours=${j||30}`),
};

/* ── AI/ML  →  /api/ai ── */
export const aiService = {
  getRecommandations:    (uid)   => api.get(`/ai/recommandations/${uid}`),
  markApplied:           (id, d) => api.post(`/ai/recommandations/${id}/apply`, d),
  markIgnored:           (id)    => api.patch(`/ai/recommandations/${id}/ignore`),
  getPrevisionRendement: (pid)   => api.get(`/ai/prevision/rendement/${pid}`),
  getSemisOptimal:       (pid)   => api.get(`/ai/prevision/semis-optimal/${pid}`),
  getProfilZone:         (zone)  => api.get(`/ai/clustering/profil-zone?zone=${zone}`),
  getBesoinIrrigation:   (pid)   => api.get(`/ai/irrigation/besoin/${pid}`),
};

/* ── PARCELLES  →  /api/parcelles ── */
export const parcelleService = {
  getMes:      ()       => api.get('/parcelles'),
  getOne:      (id)     => api.get(`/parcelles/${id}`),
  create:      (d)      => api.post('/parcelles', d),
  update:      (id, d)  => api.put(`/parcelles/${id}`, d),
  delete:      (id)     => api.delete(`/parcelles/${id}`),
  getCycle:    (id)     => api.get(`/parcelles/${id}/cycle`),
  getBilanEau: (id)     => api.get(`/parcelles/${id}/bilan-eau`),
};

/* ── MARCHÉ  →  /api/marche ── */
export const marcheService = {
  getPrixActuels: (culture='oignon') => api.get(`/marche/prix?culture=${culture}`),
  getHistoPrix:   (culture, mois=6)  => api.get(`/marche/historique?culture=${culture}&mois=${mois}`),
  getMarches:     ()                 => api.get('/marche/listes'),
  getRecommVente: (pid)              => api.get(`/marche/recomm-vente/${pid}`),
  getStrategie:   (pid)              => api.get(`/marche/strategie/${pid}`),
};

/* ── ALERTES  →  /api/alertes ── */
export const alerteService = {
  getMes:        () => api.get('/alertes'),
  getActives:    () => api.get('/alertes/actives'),
  acquitter: (id)   => api.patch(`/alertes/${id}/acquitter`),
  getHistorique: () => api.get('/alertes/historique'),
};

/* ── ADMIN  →  /api/admin ── */
export const adminService = {
  getDashboard:    ()        => api.get('/admin/dashboard'),
  getStats:        ()        => api.get('/admin/stats'),
  getUsers:        (params)  => api.get('/admin/users', { params }),
  getUserById:     (id)      => api.get(`/admin/users/${id}`),
  createUser:      (d)       => api.post('/admin/users', d),
  updateUser:      (id, d)   => api.put(`/admin/users/${id}`, d),
  deleteUser:      (id)      => api.delete(`/admin/users/${id}`),
  getRegles:       ()        => api.get('/admin/regles'),
  createRegle:     (d)       => api.post('/admin/regles', d),
  updateRegle:     (id, d)   => api.put(`/admin/regles/${id}`, d),
  toggleRegle:     (id)      => api.patch(`/admin/regles/${id}/toggle`),
  getRapports:     ()        => api.get('/admin/rapports'),
  genererRapport:  (d)       => api.post('/admin/rapports/generer', d),
  getSanteSysteme: ()        => api.get('/admin/sante'),
};
