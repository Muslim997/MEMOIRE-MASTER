/* ════════════════════════════════════════════════════
   MOCK DATA pour routes démo (sans authentification)
   ════════════════════════════════════════════════════ */

export const MOCK_USER = {
  id: 'demo-001',
  prenom: 'Mamadou',
  nom: 'Diallo',
  email: 'demo@agri-intel.sn',
  telephone: '+221 77 123 45 67',
  region: 'Thiès',
  role: 'producteur',
};

export const MOCK_CLIMAT = {
  temp: 34,
  etp: 6.2,
  hygro: 42,
  description: 'Partiellement nuageux',
  icon: '⛅',
  vent: 12,
  humidite: 65,
};

export const MOCK_PARCELLES = [
  { id: 'p1', nom: 'Parcelle principale', superficie: 2.5, culture: 'Oignon', statut: 'active', dateCreation: '2025-01-15' },
  { id: 'p2', nom: 'Parcelle secondaire', superficie: 1.2, culture: 'Oignon', statut: 'active', dateCreation: '2025-02-01' },
];

export const MOCK_RECOS = [
  {
    id: 'r1',
    type: 'irrigation',
    priorite: 'haute',
    titre: 'Irrigation urgente — Stress hydrique détecté',
    description: 'Hygrométrie sol : 42% (< seuil 45%). Irriguer 25mm ce soir entre 18h et 20h.',
    raisonnement: 'Règle IF hygrometrie < 45% THEN irrigation urgente. Modèle : Random Forest (confiance 91%)',
    confiance: 91,
    age: 'Il y a 2h',
    appliquee: false,
  },
  {
    id: 'r2',
    type: 'fertilisation',
    priorite: 'moyenne',
    titre: 'Apport en azote recommandé',
    description: 'Phase de grossissement — apport de 50kg N/ha recommandé',
    raisonnement: 'IF phase = grossissement AND culture = oignon THEN apport azote. Modèle : XGBoost (confiance 87%)',
    confiance: 87,
    age: 'Il y a 5h',
    appliquee: false,
  },
];

export const MOCK_ALERTES = [
  { id: 'a1', type: 'stress_hydrique', niveau: 'critique', message: 'Hygrométrie sol低于 seuil critique', traitee: false, date: '2025-04-25T10:30:00Z' },
  { id: 'a2', type: 'temperature', niveau: 'warning', message: 'Température élevée prévue', traitee: false, date: '2025-04-25T08:00:00Z' },
];

export const MOCK_BESOIN_IRRIGATION = {
  dose: 25,
  frequence: 'quotidienne',
  periode: '18h-20h',
};

export const MOCK_PREVISION = {
  rendement: 8.5,
  unite: 't/ha',
  confiance: 89,
  date: '2025-04-25',
};

export const MOCK_PRIX = [
  { marche: 'Dakar', prix: 350, variation: 2.5 },
  { marche: 'Thiès', prix: 320, variation: -1.2 },
  { marche: 'Saint-Louis', prix: 340, variation: 0.8 },
];

export const MOCK_ADMIN_STATS = {
  users: 124,
  producteurs: 89,
  parcelles: 156,
  recos: 1847,
  alertes: 42,
};

export const MOCK_ADMIN_USERS = [
  {id:1,prenom:'Mamadou',nom:'Diallo',email:'m.diallo@email.com',role:'producteur',region:'Thiès',parcelles:2,connexion:'Aujourd\'hui',actif:true},
  {id:2,prenom:'Fatou',nom:'Ba',email:'f.ba@email.com',role:'producteur',region:'Saint-Louis',parcelles:1,connexion:'Aujourd\'hui',actif:true},
  {id:3,prenom:'Ibrahim',nom:'Sow',email:'i.sow@conseil.sn',role:'conseiller',region:'Thiès',parcelles:0,connexion:'Hier',actif:true},
  {id:4,prenom:'Aminata',nom:'Ndiaye',email:'a.ndiaye@email.com',role:'producteur',region:'Casamance',parcelles:3,connexion:'Il y a 3j',actif:false},
  {id:5,prenom:'Oumar',nom:'Faye',email:'o.faye@agri.sn',role:'superviseur',region:'Saint-Louis',parcelles:0,connexion:'Aujourd\'hui',actif:true},
  {id:6,prenom:'Rokhaya',nom:'Diop',email:'r.diop@email.com',role:'producteur',region:'Louga',parcelles:1,connexion:'Hier',actif:true},
  {id:7,prenom:'Cheikh',nom:'Fall',email:'c.fall@conseil.sn',role:'conseiller',region:'Casamance',parcelles:0,connexion:'Il y a 2j',actif:true},
  {id:8,prenom:'Mariama',nom:'Cissé',email:'m.cisse@email.com',role:'producteur',region:'Diourbel',parcelles:2,connexion:'Aujourd\'hui',actif:true},
];

export const MOCK_ADMIN_REGLES = [
  {id:'R01',nom:'Alerte stress hydrique',cond:'hygro_sol < 45%',action:'Recommandation irrigation + alerte MOYENNE',priorite:'haute',actif:true,declenchements:47},
  {id:'R02',nom:'Reporter pulvérisation',cond:'temp_max > 38',action:'Recommandation report traitement + alerte HAUTE',priorite:'haute',actif:true,declenchements:12},
  {id:'R03',nom:'Adapter irrigation canicule',cond:'temp_max > 38 AND etp > 7',action:'Réduire dose + horaire matinal',priorite:'haute',actif:true,declenchements:8},
  {id:'R04',nom:'Semis oignon optimal',cond:'date IN [15mai,15jun] AND temp_moy < 34',action:'Recommandation début semis + variété',priorite:'normale',actif:true,declenchements:89},
  {id:'R05',nom:'Récolte optimale',cond:'jours_cycle >= 90 AND vent < 20',action:'Recommandation planification récolte',priorite:'normale',actif:false,declenchements:0},
];

export const MOCK_ADMIN_SANTE_SYSTEME = [
  { name:'🌐 API OpenWeatherMap', status:'ok', pct:100 },
  { name:'🧠 Module IA (Python/Flask)', status:'ok', pct:98 },
  { name:'🗄️ Base PostgreSQL', status:'ok', pct:100 },
  { name:'📡 Service notifications', status:'ok', pct:95 },
  { name:'⏱ Planificateur CRON', status:'warn', pct:80 },
];

export const MOCK_ADMIN_RAPPORTS = [
  {id:1,titre:'Rapport mensuel producteurs — Thiès',periode:'Mars 2025',date:'01 Avr. 2025',format:'PDF'},
  {id:2,titre:'Performance modèles IA — Q1 2025',periode:'Jan–Mar 2025',date:'01 Avr. 2025',format:'CSV'},
  {id:3,titre:'Analyse stress hydrique — Saison sèche',periode:'Nov 2024–Mar 2025',date:'15 Mar. 2025',format:'PDF'},
];