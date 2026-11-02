import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useForm } from 'react-hook-form';
import AppLayout from '../layout/AppLayout';
import { Card, CardHeader, CardBody, StatCard, Badge, Button, Input, Select, Textarea, Table, Tabs, Toggle, ProgressBar, Spinner, EmptyState } from '../ui';
import { useAdminDashboard, useAdminStats, useAdminUsers, useAdminRegles, useAdminRapports, useSanteSysteme, useCreateRegle, useToggleRegle, useDeleteUser, useCreateUser, useUpdateUser } from '../../hooks/useData';

/* ══════════════ ADMIN DASHBOARD ══════════════ */
export function AdminDashboardPage() {
  const { data:stats }  = useAdminStats();
  const { data:sante }  = useSanteSysteme();
  const MOCK_STATS = { users:124, producteurs:89, parcelles:156, recos:1847, alertes:42 };
  const s = stats || MOCK_STATS;
  const ACTIVITY_DATA = [{m:'Nov',v:800},{m:'Déc',v:1100},{m:'Jan',v:1220},{m:'Fév',v:1400},{m:'Mar',v:1500},{m:'Avr',v:1847}];
  const SERVICES = [
    { name:'🌐 API OpenWeatherMap', status:'ok', pct:100 },
    { name:'🧠 Module IA (Python/Flask)', status:'ok', pct:98 },
    { name:'🗄️ Base PostgreSQL', status:'ok', pct:100 },
    { name:'📡 Service notifications', status:'ok', pct:95 },
    { name:'⏱ Planificateur CRON', status:'warn', pct:80 },
  ];
  const santeList = sante || SERVICES;

  return (
    <AppLayout isAdmin title="⚙️ Tableau de bord Administrateur" subtitle={`${new Date().toLocaleDateString('fr-FR',{weekday:'long',day:'numeric',month:'long',year:'numeric'})} · Système opérationnel`}>

      {/* Mini stats */}
      <div className="grid-4" style={{ marginBottom:20, gridTemplateColumns:'repeat(5,1fr)' }}>
        <StatCard icon="👥" value={s.users}       label="Utilisateurs inscrits" change="↑ +8 ce mois"  changeUp accentColor="var(--forest)" />
        <StatCard icon="🌾" value={s.producteurs}  label="Producteurs actifs"   change="↑ +5 ce mois"  changeUp accentColor="var(--light)" />
        <StatCard icon="🗺️" value={s.parcelles}    label="Parcelles enregistrées" change="↑ +12 ce mois" changeUp accentColor="var(--gold)" />
        <StatCard icon="💡" value={s.recos.toLocaleString()} label="Recommandations" change="Record mensuel ↑" changeUp accentColor="var(--sky)" />
        <StatCard icon="🔔" value={s.alertes}      label="Alertes émises" change="7 haute sévérité" accentColor="var(--terra)" />
      </div>

      <div className="grid-2" style={{ marginBottom:16 }}>
        {/* Santé système */}
        <Card>
          <CardHeader title="🔧 Santé du système" action={<Badge variant="success" dot>Opérationnel</Badge>} />
          <CardBody>
            {santeList.map((s2,i)=>(
              <div key={i} style={{ marginBottom:i<santeList.length-1?16:0 }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', fontSize:'0.8125rem', marginBottom:4 }}>
                  <span style={{ fontWeight:500 }}>{s2.name}</span>
                  <span style={{ fontWeight:600, color:s2.status==='ok'?'var(--success)':'var(--warning)', fontSize:'0.75rem' }}>
                    {s2.status==='ok'?'✅ Opérationnel':'⚠️ Attention'}
                  </span>
                </div>
                <ProgressBar value={s2.pct} color={s2.status==='ok'?'var(--success)':'var(--warning)'} />
              </div>
            ))}
          </CardBody>
        </Card>

        {/* Activité + graphique */}
        <Card>
          <CardHeader title="📈 Recommandations générées — 6 mois" />
          <CardBody>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ACTIVITY_DATA} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="m" tick={{ fontSize:10, fill:'var(--gray)' }} />
                <YAxis tick={{ fontSize:10, fill:'var(--gray)' }} />
                <Tooltip formatter={v=>[v,'Recommandations']} />
                <Bar dataKey="v" fill="var(--gold)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ textAlign:'center', fontSize:'0.75rem', color:'var(--gold)', fontWeight:600, marginTop:6 }}>
              📈 Avril 2025 : 1 847 — record mensuel
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Adoption régionale */}
      <Card>
        <CardHeader title="🗺️ Adoption par région — Producteurs actifs" />
        <CardBody>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:12 }}>
            {[{n:'Thiès',v:38,c:'var(--forest)'},{n:'Saint-Louis',v:24,c:'var(--sky)'},{n:'Casamance',v:18,c:'var(--moss)'},{n:'Autres',v:9,c:'var(--gold)'}].map((r,i)=>(
              <div key={i} style={{ textAlign:'center', padding:16, background:'var(--off-white)', borderRadius:10 }}>
                <div style={{ fontFamily:'var(--ff-head)', fontSize:'2rem', color:r.c }}>{r.v}</div>
                <div style={{ fontSize:'0.8125rem', fontWeight:600, marginBottom:8 }}>{r.n}</div>
                <ProgressBar value={Math.round(r.v/89*100)} color={r.c} />
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ GESTION UTILISATEURS ══════════════ */
export function AdminUsersPage() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [userToDelete, setUserToDelete] = useState(null);
  const { data:users, isLoading } = useAdminUsers({ search });
  const deleteMutation = useDeleteUser();

  const MOCK_USERS = [
    {id:1,prenom:'Mamadou',nom:'Diallo',email:'m.diallo@email.com',role:'producteur',region:'Thiès',parcelles:2,connexion:'Aujourd\'hui',actif:true},
    {id:2,prenom:'Fatou',nom:'Ba',email:'f.ba@email.com',role:'producteur',region:'Saint-Louis',parcelles:1,connexion:'Aujourd\'hui',actif:true},
    {id:3,prenom:'Ibrahim',nom:'Sow',email:'i.sow@conseil.sn',role:'conseiller',region:'Thiès',parcelles:0,connexion:'Hier',actif:true},
    {id:4,prenom:'Aminata',nom:'Ndiaye',email:'a.ndiaye@email.com',role:'producteur',region:'Casamance',parcelles:3,connexion:'Il y a 3j',actif:false},
    {id:5,prenom:'Oumar',nom:'Faye',email:'o.faye@agri.sn',role:'superviseur',region:'Saint-Louis',parcelles:0,connexion:'Aujourd\'hui',actif:true},
    {id:6,prenom:'Rokhaya',nom:'Diop',email:'r.diop@email.com',role:'producteur',region:'Louga',parcelles:1,connexion:'Hier',actif:true},
    {id:7,prenom:'Cheikh',nom:'Fall',email:'c.fall@conseil.sn',role:'conseiller',region:'Casamance',parcelles:0,connexion:'Il y a 2j',actif:true},
    {id:8,prenom:'Mariama',nom:'Cissé',email:'m.cisse@email.com',role:'producteur',region:'Diourbel',parcelles:2,connexion:'Aujourd\'hui',actif:true},
  ];
  const userList = users || MOCK_USERS;
  const userToDeleteInfo = userList.find(u => u.id === userToDelete);

  const handleDeleteClick = (userId) => {
    setUserToDelete(userId);
  };

  const confirmDelete = () => {
    if (userToDelete) {
      deleteMutation.mutate(userToDelete);
      setUserToDelete(null);
    }
  };

  const cancelDelete = () => {
    setUserToDelete(null);
  };

  return (
    <AppLayout isAdmin title="👥 Gestion des Utilisateurs" subtitle="124 comptes · 89 producteurs · 18 conseillers · 17 superviseurs">
      {/* Filtres */}
      <div style={{ display:'flex', gap:10, marginBottom:16, flexWrap:'wrap', alignItems:'flex-end' }}>
        <div style={{ flex:'1 1 260px', maxWidth:300 }}>
          <Input placeholder="🔍 Rechercher un utilisateur..." value={search} onChange={e=>setSearch(e.target.value)} />
        </div>
        <Button onClick={()=>navigate('/admin/users/add')}>+ Ajouter utilisateur</Button>
      </div>

      <Card>
        <CardBody style={{ padding:0 }}>
          {isLoading ? <div style={{textAlign:'center',padding:40}}><Spinner size="lg"/></div> :
            <Table
              headers={['#','Nom complet','Région','Parcelles','Connexion','Statut','Actions']}
              rows={userList.map(u=>[
                <span style={{fontFamily:'var(--ff-mono)',fontSize:'0.6875rem',color:'var(--gray-lt)'}}>#{u.id.toString().padStart(3,'0')}</span>,
                <div><div style={{fontWeight:600,color:'var(--forest)'}}>{u.prenom} {u.nom}</div><div style={{fontSize:'0.6875rem',color:'var(--gray)'}}>{u.email}</div></div>,
                u.region, u.parcelles||'—', u.connexion,
                <Badge variant={u.actif?'success':'gray'} dot>{u.actif?'Actif':'Inactif'}</Badge>,
                <div style={{display:'flex',gap:6}}>
                  <Button size="sm" variant="ghost" onClick={()=>window.location.href=`mailto:${u.email}`}>📧 Voir</Button>
                  <Button size="sm" variant="ghost" onClick={()=>navigate(`/admin/users/${u.id}/edit`)}>✏️ Éditer</Button>
                  <Button size="sm" variant="danger" onClick={()=>handleDeleteClick(u.id)} disabled={deleteMutation.isPending}>🗑️ Supprimer</Button>
                </div>
              ])}
            />
          }
        </CardBody>
      </Card>

      {/* Modal de confirmation suppression */}
      {userToDelete && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.5)', zIndex:1000, display:'flex', alignItems:'center', justifyContent:'center' }}>
          <div style={{ background:'#fff', borderRadius:12, padding:28, maxWidth:420, width:'90%', boxShadow:'0 20px 60px rgba(0,0,0,.3)' }}>
            <div style={{ fontSize:'2rem', textAlign:'center', marginBottom:12 }}>🗑️</div>
            <div style={{ fontSize:'1rem', fontWeight:700, color:'var(--danger)', textAlign:'center', marginBottom:8 }}>Confirmer la suppression</div>
            <div style={{ fontSize:'0.875rem', color:'var(--gray)', textAlign:'center', marginBottom:20 }}>
              Supprimer <strong>{userToDeleteInfo?.prenom} {userToDeleteInfo?.nom}</strong> ?<br/>
              <span style={{ fontSize:'0.75rem' }}>{userToDeleteInfo?.email}</span><br/>
              <span style={{ color:'var(--danger)', fontSize:'0.75rem' }}>Cette action est irréversible.</span>
            </div>
            <div style={{ display:'flex', gap:8, justifyContent:'center' }}>
              <Button variant="danger" onClick={confirmDelete} loading={deleteMutation.isPending}>Supprimer</Button>
              <Button variant="ghost" onClick={cancelDelete} disabled={deleteMutation.isPending}>Annuler</Button>
            </div>
          </div>
        </div>
      )}

      {/* Pagination */}
      <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginTop:12, fontSize:'0.8125rem', color:'var(--gray)' }}>
        <span>Affichage {userList.length} / 124 utilisateurs</span>
        <div style={{ display:'flex', gap:6 }}>
          {['←','1','2','3','...','16','→'].map((p,i)=>(
            <Button key={i} size="sm" variant={p==='1'?'primary':'ghost'} onClick={()=>{}}>{p}</Button>
          ))}
        </div>
      </div>
    </AppLayout>
  );
}

/* ══════════════ RÈGLES DE DÉCISION ══════════════ */
export function AdminReglesPage() {
  const navigate = useNavigate();
  const { data:regles, isLoading } = useAdminRegles();
  const createMutation = useCreateRegle();
  const toggleMutation = useToggleRegle();
  const { register, handleSubmit, reset } = useForm();
  const [showForm, setShowForm] = useState(false);
  const MOCK_REGLES = [
    {id:'R01',nom:'Alerte stress hydrique',cond:'hygro_sol < 45%',action:'Recommandation irrigation + alerte MOYENNE',priorite:'haute',actif:true,declenchements:47},
    {id:'R02',nom:'Reporter pulvérisation',cond:'temp_max > 38',action:'Recommandation report traitement + alerte HAUTE',priorite:'haute',actif:true,declenchements:12},
    {id:'R03',nom:'Adapter irrigation canicule',cond:'temp_max > 38 AND etp > 7',action:'Réduire dose + horaire matinal',priorite:'haute',actif:true,declenchements:8},
    {id:'R04',nom:'Semis oignon optimal',cond:'date IN [15mai,15jun] AND temp_moy < 34',action:'Recommandation début semis + variété',priorite:'normale',actif:true,declenchements:89},
    {id:'R05',nom:'Récolte optimale',cond:'jours_cycle >= 90 AND vent < 20',action:'Recommandation planification récolte',priorite:'normale',actif:false,declenchements:0},
  ];
  const regleList = regles || MOCK_REGLES;

  const onSubmit = async (d) => { await createMutation.mutateAsync(d); reset(); setShowForm(false); };

  return (
    <AppLayout isAdmin title="📋 Moteur de Règles de Décision" subtitle="Règles IF-THEN · Variables : T°, ETP, Hygro. sol, Vent · Évaluation toutes les heures">
      <div style={{ background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:8, padding:'10px 14px', fontSize:'0.8125rem', color:'#1E40AF', fontWeight:600, marginBottom:14 }}>
        💡 Les règles utilisent : <code>temp_max</code>, <code>etp</code>, <code>hygro_sol</code>, <code>vent</code>, <code>stade</code>, <code>jours_cycle</code> — jamais la pluviométrie (saison sèche)
      </div>

      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:14 }}>
        <Button onClick={()=>navigate('/admin/regles/add')}>+ Nouvelle règle</Button>
      </div>

      <Card style={{ marginBottom:16 }}>
        <CardBody style={{ padding:0 }}>
          {isLoading ? <div style={{textAlign:'center',padding:40}}><Spinner size="lg"/></div> :
            <Table
              headers={['ID','Nom','Condition (IF)','Action (THEN)','Priorité','Statut','Décl./mois','Actions']}
              rows={regleList.map(r=>[
                <span style={{fontFamily:'var(--ff-mono)',color:'#6c3483',fontWeight:600}}>{r.id}</span>,
                <strong>{r.nom}</strong>,
                <code style={{fontSize:'0.75rem',color:'var(--terra)'}}>{r.cond}</code>,
                <span style={{fontSize:'0.75rem'}}>{r.action}</span>,
                <Badge variant={r.priorite==='haute'?'danger':'gold'}>{r.priorite.toUpperCase()}</Badge>,
                <div style={{display:'flex',alignItems:'center',gap:6}}>
                  <Toggle checked={r.actif} onChange={()=>toggleMutation.mutate(r.id)} />
                  <Badge variant={r.actif?'success':'gray'} dot>{r.actif?'Active':'Inactive'}</Badge>
                </div>,
                <span style={{fontFamily:'var(--ff-mono)'}}>{r.declenchements}x</span>,
                <div style={{display:'flex',gap:6}}>
                  <Button size="sm" variant="ghost" onClick={()=>navigate(`/admin/regles/${r.id}/edit`)}>✏️</Button>
                  <Button size="sm" variant="ghost" onClick={()=>toggleMutation.mutate(r.id)}>{r.actif?'⏸':'▶'}</Button>
                </div>
              ])}
            />
          }
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ CONFIGURATION IA ══════════════ */
export function AdminIAPage() {
  const MODELES = [
    { nom:'Régression — Prévision Rendement', type:'Random Forest', version:'v2.3', statut:'actif', perf:'MAE : 0.42 t/ha · R² : 0.89', dernierEntrainement:'01 Avr. 2025', couleur:'var(--success)' },
    { nom:'Classification — Semis Optimal', type:'Gradient Boosting', version:'v1.8', statut:'actif', perf:'F1 : 0.87 · AUC : 0.92', dernierEntrainement:'15 Mar. 2025', couleur:'var(--success)' },
    { nom:'Clustering — Segmentation Zones', type:'K-Means (k=5)', version:'v1.2', statut:'actif', perf:'Silhouette : 0.72', dernierEntrainement:'01 Mar. 2025', couleur:'var(--gold)' },
  ];
  const PARAMS = [
    { label:'Kc oignon (coefficient cultural)', valeur:'0.85', unite:'', editable:true },
    { label:'Seuil stress hydrique', valeur:'45', unite:'%', editable:true },
    { label:'Seuil canicule', valeur:'38', unite:'°C', editable:true },
    { label:'Seuil ETP élevée', valeur:'7', unite:'mm/j', editable:true },
    { label:'Seuil vent fort', valeur:'35', unite:'km/h', editable:true },
    { label:'Fréquence évaluation règles', valeur:'60', unite:'min', editable:true },
  ];
  return (
    <AppLayout isAdmin title="🧠 Configuration IA & Modèles ML" subtitle="Paramètres des modèles scikit-learn · Variables : T°, ETP, Hygro. sol, Vent">
      <div style={{ background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:8, padding:'10px 14px', fontSize:'0.8125rem', color:'#1E40AF', fontWeight:600, marginBottom:16 }}>
        🤖 Modèles entraînés sur données sénégalaises · Saison sèche uniquement · Variables : T°, Évapotranspiration, Hygrométrie sol, Vent — <strong>jamais la pluviométrie</strong>
      </div>

      <Card style={{ marginBottom:16 }}>
        <CardHeader title="📊 Modèles actifs" />
        <CardBody style={{ padding:0 }}>
          <Table
            headers={['Modèle','Type','Version','Performance','Dernier entraînement','Statut']}
            rows={MODELES.map(m=>[
              <strong>{m.nom}</strong>,
              <span style={{ fontFamily:'var(--ff-mono)', fontSize:'0.75rem' }}>{m.type}</span>,
              <Badge variant="gray">{m.version}</Badge>,
              <span style={{ fontSize:'0.75rem', color:m.couleur, fontWeight:600 }}>{m.perf}</span>,
              m.dernierEntrainement,
              <Badge variant="success" dot>{m.statut}</Badge>,
            ])}
          />
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="⚙️ Paramètres du moteur de décision" action={<Button size="sm" variant="gold">💾 Sauvegarder</Button>} />
        <CardBody>
          <div style={{ display:'grid', gridTemplateColumns:'repeat(3,1fr)', gap:12 }}>
            {PARAMS.map((p,i)=>(
              <div key={i} style={{ background:'var(--off-white)', borderRadius:8, padding:12 }}>
                <div style={{ fontSize:'0.6875rem', color:'var(--gray)', textTransform:'uppercase', letterSpacing:.5, marginBottom:6 }}>{p.label}</div>
                <div style={{ display:'flex', alignItems:'center', gap:6 }}>
                  <input defaultValue={p.valeur} style={{ width:'70px', padding:'6px 10px', border:'1.5px solid var(--border)', borderRadius:6, fontSize:'0.9375rem', fontWeight:700, color:'var(--forest)', background:'#fff', outline:'none', textAlign:'center' }} />
                  {p.unite && <span style={{ fontSize:'0.8125rem', color:'var(--gray)', fontWeight:600 }}>{p.unite}</span>}
                </div>
              </div>
            ))}
          </div>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ SANTÉ SYSTÈME ══════════════ */
export function AdminSantePage() {
  const { data:sante } = useSanteSysteme();
  const SERVICES = [
    { name:'🌐 API OpenWeatherMap', status:'ok', pct:100, latence:'142ms', appels:'1 247/j' },
    { name:'🧠 Module IA (Python/Flask)', status:'ok', pct:98, latence:'380ms', appels:'847/j' },
    { name:'🗄️ Base PostgreSQL', status:'ok', pct:100, latence:'8ms', appels:'12 450/j' },
    { name:'📡 Service notifications', status:'ok', pct:95, latence:'210ms', appels:'320/j' },
    { name:'⏱ Planificateur CRON', status:'warn', pct:80, latence:'—', appels:'24/j' },
    { name:'🔐 Redis (cache JWT)', status:'ok', pct:100, latence:'2ms', appels:'5 200/j' },
  ];
  const services = sante || SERVICES;
  const nbOk = services.filter(s=>s.status==='ok').length;

  return (
    <AppLayout isAdmin title="🔧 Santé du Système" subtitle="Monitoring temps réel · Microservices · Mise à jour toutes les 60s">
      <div className="grid-4" style={{ marginBottom:20 }}>
        <StatCard icon="✅" value={`${nbOk}/${services.length}`} label="Services opérationnels" changeUp accentColor="var(--success)" />
        <StatCard icon="⚡" value="142ms" label="Latence API Gateway" change="Excellent" changeUp accentColor="var(--sky)" />
        <StatCard icon="📈" value="99.2%" label="Uptime 30 jours" changeUp accentColor="var(--forest)" />
        <StatCard icon="📦" value="19 897" label="Requêtes aujourd'hui" accentColor="var(--gold)" />
      </div>

      <Card>
        <CardHeader title="🔍 État des microservices" action={<Badge variant="success" dot>Système opérationnel</Badge>} />
        <CardBody style={{ padding:0 }}>
          <Table
            headers={['Service','Statut','Disponibilité','Latence','Appels/jour']}
            rows={services.map(s=>[
              <strong>{s.name}</strong>,
              <Badge variant={s.status==='ok'?'success':'warning'} dot>{s.status==='ok'?'Opérationnel':'Attention'}</Badge>,
              <div style={{ minWidth:120 }}><ProgressBar value={s.pct} color={s.status==='ok'?'var(--success)':'var(--warning)'} /></div>,
              <span style={{ fontFamily:'var(--ff-mono)', fontSize:'0.75rem' }}>{s.latence}</span>,
              s.appels,
            ])}
          />
        </CardBody>
      </Card>
    </AppLayout>
  );
}

export function AdminRapportsPage() {
  const navigate = useNavigate();
  const { data:rapports } = useAdminRapports();
  const MOCK_RAPPORTS = [
    {id:1,titre:'Rapport mensuel producteurs — Thiès',periode:'Mars 2025',date:'01 Avr. 2025',format:'PDF'},
    {id:2,titre:'Performance modèles IA — Q1 2025',periode:'Jan–Mar 2025',date:'01 Avr. 2025',format:'CSV'},
    {id:3,titre:'Analyse stress hydrique — Saison sèche',periode:'Nov 2024–Mar 2025',date:'15 Mar. 2025',format:'PDF'},
  ];

  return (
    <AppLayout isAdmin title="📊 Rapports & Statistiques IA" subtitle="Tableau de bord analytique · Performance plateforme & modèles ML">
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:16, gap:10 }}>
        <Button variant="ghost">Avril 2025 ▾</Button>
        <Button variant="gold" onClick={()=>navigate('/admin/rapports/generate')}>📥 Générer rapport</Button>
      </div>

      {/* KPIs perf */}
      <div className="grid-4" style={{ marginBottom:20 }}>
        <StatCard icon="💡" value="1 847" label="Recommandations générées" change="↑ +23% vs mars" changeUp accentColor="var(--forest)" />
        <StatCard icon="✅" value="73%"    label="Taux de suivi (appliquées)" change="↑ Excellent taux" changeUp accentColor="var(--success)" />
        <StatCard icon="🎯" value="91%"    label="Précision modèle régression" change="MAE = 0.42 t/ha" changeUp accentColor="var(--gold)" />
        <StatCard icon="📈" value="87%"    label="F1-score classification" change="Seuil cible 85% ✅" changeUp accentColor="var(--sky)" />
      </div>

      {/* Performance modèles */}
      <Card style={{ marginBottom:16 }}>
        <CardHeader title="🧠 Performance des modèles IA" />
        <CardBody>
          {[
            {n:'Régression — Prévision Rendement',m:'Random Forest · MAE: 0.42 t/ha · R²: 0.89',pct:91,c:'var(--success)'},
            {n:'Classification — Semis Optimal',m:'Gradient Boosting · F1: 0.87 · AUC: 0.92',pct:87,c:'var(--success)'},
            {n:'Clustering — Segmentation Zones',m:'K-Means (k=5) · Silhouette: 0.72',pct:72,c:'var(--gold)'},
          ].map((m,i)=>(
            <div key={i} style={{ marginBottom:i<2?20:0 }}>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.875rem', marginBottom:5 }}>
                <strong>{m.n}</strong><span style={{color:m.c,fontWeight:700}}>{m.pct}%</span>
              </div>
              <ProgressBar value={m.pct} color={m.c} height={10} />
              <div style={{ fontSize:'0.6875rem', color:'var(--gray)', marginTop:3 }}>{m.m}</div>
            </div>
          ))}
        </CardBody>
      </Card>

      {/* Tableau rapports */}
      <Card>
        <CardHeader title="📄 Rapports générés" action={<Button size="sm" onClick={()=>navigate('/admin/rapports/generate')}>+ Générer rapport</Button>} />
        <CardBody style={{ padding:0 }}>
          <Table headers={['Rapport','Période','Date','Format','Actions']}
            rows={(rapports||MOCK_RAPPORTS).map(r=>[
              <strong>{r.titre}</strong>,
              r.periode, r.date,
              <Badge variant={r.format==='PDF'?'success':'gold'}>{r.format}</Badge>,
              <Button size="sm" variant="ghost" onClick={()=>window.open('#', '_blank')}>📥 Télécharger</Button>
            ])} />
        </CardBody>
      </Card>
    </AppLayout>
  );
}
