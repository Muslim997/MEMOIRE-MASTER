import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import {
  climatService, aiService, parcelleService,
  marcheService, alerteService, adminService
} from '../services';
import {
  MOCK_USER, MOCK_CLIMAT, MOCK_PARCELLES, MOCK_RECOS,
  MOCK_ALERTES, MOCK_BESOIN_IRRIGATION, MOCK_PREVISION,
  MOCK_PRIX, MOCK_ADMIN_STATS, MOCK_ADMIN_USERS, MOCK_ADMIN_REGLES,
  MOCK_ADMIN_SANTE_SYSTEME, MOCK_ADMIN_RAPPORTS
} from './mockData';

/* ═══════════════════════════════════════════════════
   Helper: vérifier si on est en mode démo (sans auth)
   ═══════════════════════════════════════════════════ */
const isDemoMode = () => {
  const token = localStorage.getItem('agri_token');
  return !token && window.location.pathname.startsWith('/demo');
};

/* ── CLIMAT ── */
export const useClimatActuel = (zone) => useQuery({
  queryKey: ['climat', zone],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_CLIMAT) : climatService.getCurrent(zone),
  enabled: !!zone,
  refetchInterval: 15 * 60 * 1000
});
export const useForecast7j = (zone) => useQuery({
  queryKey: ['forecast7j', zone],
  queryFn: () => isDemoMode() ? Promise.resolve([
    { jour: 'Jeu.', temp: 34, icon: '⛅' }, { jour: 'Ven.', temp: 37, icon: '☀️' },
    { jour: 'Sam.', temp: 35, icon: '🌤️' }, { jour: 'Dim.', temp: 33, icon: '☀️' },
    { jour: 'Lun.', temp: 31, icon: '⛅' }, { jour: 'Mar.', temp: 33, icon: '☀️' },
  ]) : climatService.getForecast7j(zone),
  enabled: !!zone,
  refetchInterval: 60 * 60 * 1000
});
export const useETP = (zone) => useQuery({
  queryKey: ['etp', zone],
  queryFn: () => isDemoMode() ? Promise.resolve(6.2) : climatService.getETP(zone),
  enabled: !!zone,
  refetchInterval: 30 * 60 * 1000
});
export const useHygroSol = (pid) => useQuery({
  queryKey: ['hygro-sol', pid],
  queryFn: () => isDemoMode() ? Promise.resolve(42) : climatService.getHygroSol(pid),
  enabled: !!pid,
  refetchInterval: 30 * 60 * 1000
});
export const useStressHydrique = (pid) => useQuery({
  queryKey: ['stress-hydrique', pid],
  queryFn: () => isDemoMode() ? Promise.resolve({ niveau: 'normal', hygro: 42 }) : climatService.getStressHydrique(pid),
  enabled: !!pid
});
export const usePlanIrrigation = (pid) => useQuery({
  queryKey: ['plan-irrig', pid],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_BESOIN_IRRIGATION) : climatService.getPlanIrrigation(pid),
  enabled: !!pid
});
export const useHistoTemp = (zone, jours) => useQuery({
  queryKey: ['histo-temp', zone, jours],
  queryFn: () => isDemoMode() ? Promise.resolve([
    { j: 'J-30', v: 32 }, { j: 'J-25', v: 33 }, { j: 'J-20', v: 34 },
    { j: 'J-15', v: 35 }, { j: 'J-10', v: 34 }, { j: 'J-5', v: 33 }, { j: 'Auj.', v: 34 }
  ]) : climatService.getHistoTemp(zone, jours),
  enabled: !!zone
});
export const useHistoETP = (zone, jours) => useQuery({
  queryKey: ['histo-etp', zone, jours],
  queryFn: () => isDemoMode() ? Promise.resolve([
    { j: 'J-30', v: 4.8 }, { j: 'J-25', v: 5.1 }, { j: 'J-20', v: 5.5 },
    { j: 'J-15', v: 5.7 }, { j: 'J-10', v: 5.9 }, { j: 'J-5', v: 6.1 }, { j: 'Auj.', v: 6.2 }
  ]) : climatService.getHistoETP(zone, jours),
  enabled: !!zone
});
export const useHistoHygro = (pid, jours) => useQuery({
  queryKey: ['histo-hygro', pid, jours],
  queryFn: () => isDemoMode() ? Promise.resolve([
    { j: 'J-30', v: 64 }, { j: 'J-25', v: 60 }, { j: 'J-20', v: 56 },
    { j: 'J-15', v: 52 }, { j: 'J-10', v: 48 }, { j: 'J-5', v: 44 }, { j: 'Auj.', v: 42 }
  ]) : climatService.getHistoHygro(pid, jours),
  enabled: true
});

/* ── AI/ML ── */
export const useRecommandations = (uid) => useQuery({
  queryKey: ['reco', uid],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_RECOS) : aiService.getRecommandations(uid),
  enabled: !!uid,
  refetchInterval: 30 * 60 * 1000
});
export const usePrevisionRendement = (pid) => useQuery({
  queryKey: ['rend', pid],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_PREVISION) : aiService.getPrevisionRendement(pid),
  enabled: !!pid
});
export const useSemisOptimal = (pid) => useQuery({
  queryKey: ['semis', pid],
  queryFn: () => isDemoMode() ? Promise.resolve({ fenetre: '15 Mai – 15 Juin', confiance: 92 }) : aiService.getSemisOptimal(pid),
  enabled: !!pid
});
export const useProfilZone = (zone) => useQuery({
  queryKey: ['profil', zone],
  queryFn: () => isDemoMode() ? Promise.resolve({ nom: 'Zone A', confiance: 72 }) : aiService.getProfilZone(zone),
  enabled: !!zone
});
export const useBesoinIrrigation = (pid) => useQuery({
  queryKey: ['besoin-irr', pid],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_BESOIN_IRRIGATION) : aiService.getBesoinIrrigation(pid),
  enabled: !!pid
});

export const useApplyReco = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:({id,d})=>aiService.markApplied(id,d), onSuccess:()=>{ qc.invalidateQueries({queryKey:['reco']}); toast.success('Recommandation appliquée !'); }});
};

/* ── PARCELLES ── */
export const useParcelles = () => useQuery({
  queryKey: ['parcelles'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_PARCELLES) : parcelleService.getMes()
});
export const useParcelle = (id) => useQuery({
  queryKey: ['parcelle', id],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_PARCELLES[0]) : parcelleService.getOne(id),
  enabled: !!id
});
export const useBilanEau = (id) => useQuery({
  queryKey: ['bilan-eau', id],
  queryFn: () => isDemoMode() ? Promise.resolve({ entree: 150, sortie: 120, reste: 30 }) : parcelleService.getBilanEau(id),
  enabled: !!id
});
export const useCycleProd = (id) => useQuery({
  queryKey: ['cycle', id],
  queryFn: () => isDemoMode() ? Promise.resolve({ etape: 'Grossissement', progression: 56 }) : parcelleService.getCycle(id),
  enabled: !!id
});

export const useCreateParcelle = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:parcelleService.create, onSuccess:()=>{ qc.invalidateQueries({queryKey:['parcelles']}); toast.success('Parcelle ajoutée !'); }});
};
export const useUpdateParcelle = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:({id,d})=>parcelleService.update(id,d), onSuccess:(_,{id})=>{ qc.invalidateQueries({queryKey:['parcelle',id]}); qc.invalidateQueries({queryKey:['parcelles']}); toast.success('Parcelle mise à jour'); }});
};
export const useDeleteParcelle = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:parcelleService.delete, onSuccess:()=>{ qc.invalidateQueries({queryKey:['parcelles']}); toast.success('Parcelle supprimée'); }});
};

/* ── MARCHÉ ── */
export const usePrixActuels = (c = 'oignon') => useQuery({
  queryKey: ['prix', c],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_PRIX) : marcheService.getPrixActuels(c),
  refetchInterval: 60 * 60 * 1000
});
export const useHistoPrix = (c, m = 6) => useQuery({
  queryKey: ['histo-prix', c, m],
  queryFn: () => isDemoMode() ? Promise.resolve([
    { date: '2025-04', prix: 320 }, { date: '2025-03', prix: 335 },
    { date: '2025-02', prix: 350 }, { date: '2025-01', prix: 345 }
  ]) : marcheService.getHistoPrix(c, m)
});
export const useRecommVente = (pid) => useQuery({
  queryKey: ['recomm-vente', pid],
  queryFn: () => isDemoMode() ? Promise.resolve({ recommandation: 'Vendre maintenant', prix: 350 }) : marcheService.getRecommVente(pid),
  enabled: true
});
export const useStrategie = (pid) => useQuery({
  queryKey: ['strategie', pid],
  queryFn: () => isDemoMode() ? Promise.resolve({ strategie: 'Attendre', raison: 'Prix en hausse' }) : marcheService.getStrategie(pid),
  enabled: true
});

/* ── ALERTES ── */
export const useAlertes = () => useQuery({
  queryKey: ['alertes'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ALERTES) : alerteService.getMes(),
  refetchInterval: 5 * 60 * 1000
});
export const useAlertesActives = () => useQuery({
  queryKey: ['alertes-actives'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ALERTES.filter(a => !a.traitee)) : alerteService.getActives(),
  refetchInterval: 5 * 60 * 1000
});
export const useHistoAlertes = () => useQuery({
  queryKey: ['alertes-histo'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ALERTES) : alerteService.getHistorique()
});
export const useAcquitterAlerte = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:alerteService.acquitter, onSuccess:()=>{ qc.invalidateQueries({queryKey:['alertes']}); qc.invalidateQueries({queryKey:['alertes-actives']}); toast.success('Alerte acquittée'); }});
};

/* ── ADMIN ── */
export const useAdminUser = (id) => useQuery({
  queryKey: ['admin-user', id],
  queryFn: () => isDemoMode()
    ? Promise.resolve(MOCK_ADMIN_USERS.find(u => u.id === Number(id)))
    : adminService.getUserById(id),
  enabled: !!id,
});
export const useAdminDashboard = () => useQuery({
  queryKey: ['admin-dash'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ADMIN_STATS) : adminService.getDashboard()
});
export const useAdminStats = () => useQuery({
  queryKey: ['admin-stats'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ADMIN_STATS) : adminService.getStats()
});
export const useAdminUsers = (params) => useQuery({
  queryKey: ['admin-users', params],
  queryFn: async () => {
    if (isDemoMode()) return MOCK_ADMIN_USERS;
    const res = await adminService.getUsers(params);
    return res.users || res;
  }
});
export const useAdminRegles = () => useQuery({
  queryKey: ['admin-regles'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ADMIN_REGLES) : adminService.getRegles()
});
export const useAdminRapports = () => useQuery({
  queryKey: ['admin-rapports'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ADMIN_RAPPORTS) : adminService.getRapports()
});
export const useSanteSysteme = () => useQuery({
  queryKey: ['sante'],
  queryFn: () => isDemoMode() ? Promise.resolve(MOCK_ADMIN_SANTE_SYSTEME) : adminService.getSanteSysteme(),
  refetchInterval: 60 * 1000
});
export const useCreateRegle = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:adminService.createRegle, onSuccess:()=>{ qc.invalidateQueries({queryKey:['admin-regles']}); toast.success('Règle créée !'); }});
};
export const useToggleRegle = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:adminService.toggleRegle, onSuccess:()=>{ qc.invalidateQueries({queryKey:['admin-regles']}); }});
};
export const useCreateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (d) => adminService.createUser(d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Utilisateur créé !'); },
    onError: (err) => toast.error(err?.response?.data?.message || 'Erreur lors de la création'),
  });
};
export const useUpdateUser = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, d }) => adminService.updateUser(id, d),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ['admin-users'] }); toast.success('Utilisateur mis à jour !'); },
    onError: (err) => toast.error(err?.response?.data?.message || 'Erreur lors de la mise à jour'),
  });
};
export const useDeleteUser = () => {
  const qc = useQueryClient();
  return useMutation({ mutationFn:adminService.deleteUser, onSuccess:()=>{ qc.invalidateQueries({queryKey:['admin-users']}); toast.success('Utilisateur supprimé'); }});
};
