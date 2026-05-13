/* ════════════════════════════════════════════════════
   Pages : Recommandations, Alertes, Marché,
           Parcelles, Prévision IA, Profil
   ════════════════════════════════════════════════════ */
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import AppLayout from '../layout/AppLayout';
import { Card, CardHeader, CardBody, Badge, Button, StatCard, AlertBanner, ProgressBar, EmptyState, Spinner, Input, Select, Textarea, Table, Tabs, Toggle } from '../ui';
import { useAuth } from '../../contexts/AuthContext';
import { useRecommandations, useApplyReco, useAlertesActives, useHistoAlertes, useAcquitterAlerte, usePrixActuels, useHistoPrix, useRecommVente, useParcelles, useCreateParcelle, useBilanEau, usePrevisionRendement, useSemisOptimal, useProfilZone } from '../../hooks/useData';

/* ══════════════ RECOMMANDATIONS ══════════════ */
export function RecommandationsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [tab, setTab] = useState('actives');
  const { data:recos, isLoading } = useRecommandations(user?.id);
  const applyMutation = useApplyReco();
  const actives = recos?.filter(r=>!r.appliquee) || [];
  const traitees = recos?.filter(r=>r.appliquee) || [];

  const RecCard = ({ rec, showApply }) => (
    <div style={{ background:rec.type==='irrigation'?'#E8F8F5':'var(--off-white)', borderRadius:10, padding:14, border:`1.5px solid ${rec.type==='irrigation'?'#9BE8D8':'var(--border)'}`, marginBottom:12 }}>
      <Badge variant={rec.priorite==='haute'?'danger':rec.priorite==='moyenne'?'warning':'irrig'}>
        {rec.priorite==='haute'?'🔴':rec.type==='irrigation'?'💧':'🟡'} {rec.badge||'Priorité '+rec.priorite}
      </Badge>
      <div style={{ fontSize:'0.9375rem', fontWeight:700, color:'var(--forest)', margin:'8px 0 4px' }}>{rec.titre||'Recommandation IA'}</div>
      <div style={{ fontSize:'0.8125rem', color:'var(--gray)', lineHeight:1.55 }}>{rec.description||'Description de la recommandation...'}</div>
      <div style={{ background:'rgba(27,58,31,.06)', borderRadius:8, padding:10, marginTop:8, fontSize:'0.75rem' }}>
        <strong>🤖 Raisonnement IA :</strong> {rec.raisonnement||`Règle déclenchée — Confiance : ${rec.confiance||91}%`}
      </div>
      <div style={{ fontSize:'0.625rem', color:'var(--gray-lt)', marginTop:6, fontFamily:'var(--ff-mono)' }}>⏱ {rec.age||'Il y a 2h'}</div>
      {showApply && (
        <div style={{ display:'flex', gap:8, marginTop:10 }}>
          <Button size="sm" variant={rec.type==='irrigation'?'irrig':'primary'} loading={applyMutation.isPending} onClick={()=>applyMutation.mutate({id:rec.id,d:{}})}>✓ Appliquer</Button>
          <Button size="sm" variant="ghost" onClick={()=>navigate(`/recommandations/${rec.id}/save`)}>💾 Sauvegarder</Button>
          <Button size="sm" variant="ghost" onClick={()=>console.log('Recommandation ignorée')}> Ignorer</Button>
        </div>
      )}
    </div>
  );

  return (
    <AppLayout title="💡 Recommandations Agricoles IA" subtitle="Générées automatiquement par le moteur IA · Mise à jour toutes les heures">
      <Tabs tabs={[{key:'actives',label:'Non traitées',count:actives.length},{key:'traitees',label:'Traitées'},{key:'toutes',label:'Toutes'}]} active={tab} onChange={setTab} />
      {isLoading ? <div style={{ textAlign:'center', padding:40 }}><Spinner size="lg" /></div> :
       actives.length === 0 && tab==='actives' ? <EmptyState icon="✅" title="Aucune recommandation active" description="Tout est en ordre pour vos parcelles !" /> :
       (tab==='actives'?actives:tab==='traitees'?traitees:recos||[]).map((r,i)=>(
         <RecCard key={i} rec={r} showApply={tab!=='traitees'} />
       ))
      }
    </AppLayout>
  );
}

/* ══════════════ ALERTES ══════════════ */
export function AlertesPage() {
  const navigate = useNavigate();
  const { data:actives, isLoading } = useAlertesActives();
  const { data:histo }              = useHistoAlertes();
  const acquitter = useAcquitterAlerte();
  const MOCK_ALERTES = [
    { id:1, type:'temperature', severite:'haute', titre:'Canicule vendredi — T° > 40°C · Impact irrigation', description:'Irriguer avant 7h ou après 19h. Réduire dose à 15mm. Éviter pulvérisations foliaires 10h–18h.', age:'Il y a 1h', points:['🚫 Annuler toute pulvérisation entre 10h et 17h','💧 Irriguer avant 7h ou après 19h (15mm max)','📱 Surveiller turgescence des feuilles samedi'] },
    { id:2, type:'hygro', severite:'moyenne', titre:'Stress hydrique — Hygrométrie sol descendue à 42%', description:'Seuil critique : 45% · Actuel : 42% · Phase : grossissement bulbe. Risque de perte de calibre de 25%.', age:'Il y a 3h', prog:42 },
  ];
  const alertesAffichees = actives || MOCK_ALERTES;

  return (
    <AppLayout title="🔔 Alertes Agricoles" subtitle="2 alertes actives · Seuils : température, hygrométrie sol, stress hydrique">
      {isLoading ? <div style={{ textAlign:'center', padding:40 }}><Spinner size="lg" /></div> :
        alertesAffichees.map((a,i)=>(
          <div key={i} style={{ background:a.severite==='haute'?'#FEF2F2':'#FFFBEB', border:`1.5px solid ${a.severite==='haute'?'#FCA5A5':'#FDE68A'}`, borderRadius:12, padding:18, marginBottom:12 }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:8 }}>
              <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                <span style={{ fontSize:'1.875rem' }}>{a.type==='temperature'?'🌡️':'💧'}</span>
                <div style={{ fontSize:'0.9375rem', fontWeight:700, color:'var(--gray-dk)' }}>{a.titre}</div>
              </div>
              <Badge variant={a.severite==='haute'?'danger':'warning'}>{(a.severite||'').toUpperCase()}</Badge>
            </div>
            <div style={{ fontSize:'0.8125rem', color:'var(--gray)', marginBottom:8 }}>{a.description}</div>
            {a.points && <ul style={{ fontSize:'0.75rem', color:'var(--gray)', marginLeft:16, lineHeight:2 }}>{a.points.map((p,j)=><li key={j}>{p}</li>)}</ul>}
            {a.prog && (
              <div style={{ margin:'10px 0' }}>
                <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.6875rem', color:'var(--gray)', marginBottom:3 }}>
                  <span>Actuel ({a.prog}%)</span><span>Seuil optimal (45%)</span>
                </div>
                <ProgressBar value={a.prog} max={100} color="var(--terra)" height={10} />
              </div>
            )}
            <div style={{ fontSize:'0.625rem', color:'var(--gray-lt)', fontFamily:'var(--ff-mono)', marginTop:8 }}>🤖 Déclenchée par seuil · {a.age}</div>
            <div style={{ display:'flex', gap:8, marginTop:10 }}>
              <Button size="sm" variant="primary" onClick={()=>acquitter.mutate(a.id)} loading={acquitter.isPending}>✓ Pris en compte</Button>
              <Button size="sm" variant="ghost" onClick={()=>navigate('/alertes/conseiller')}>📞 Appeler conseiller</Button>
            </div>
          </div>
        ))
      }
      {/* Historique */}
      <Card className="mt">
        <CardHeader title="📜 Historique des alertes" />
        <CardBody style={{ padding:0 }}>
          <Table headers={['Date','Type','Sévérité','Statut']}
            rows={(histo||[
              {date:'02 Avr.',type:'Stress hydrique (42%)',sev:'Moyenne',st:'Traitée'},
              {date:'28 Mar.',type:'Canicule 39°C',sev:'Haute',st:'Traitée'},
              {date:'15 Mar.',type:'ETP élevée >7mm/j',sev:'Moyenne',st:'Traitée'},
            ]).map(h=>[h.date,h.type,<Badge variant={h.sev?.toLowerCase()==='haute'?'danger':'warning'}>{h.sev}</Badge>,<Badge variant="success">{h.st}</Badge>])} />
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ MARCHÉ ══════════════ */
export function MarchePage() {
  const { data:prix }      = usePrixActuels();
  const { data:histoPrix } = useHistoPrix('oignon', 6);
  const MOCK_HISTO = [{m:'Nov',v:210},{m:'Déc',v:180},{m:'Jan',v:188},{m:'Fév',v:170},{m:'Mar',v:182},{m:'Avr',v:185},{m:'Mai',v:220}];

  return (
    <AppLayout title="🛒 Marché & Prix Oignon" subtitle="Prix mis à jour quotidiennement · Analyse IA de la période optimale de vente">
      {/* Bannière IA */}
      <div style={{ background:'var(--forest)', borderRadius:12, padding:'18px 20px', display:'flex', alignItems:'center', gap:18, marginBottom:16 }}>
        <span style={{ fontSize:'2.25rem' }}>🤖</span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:'0.75rem', color:'var(--gold-lt)', textTransform:'uppercase', letterSpacing:.5, fontWeight:700 }}>Recommandation IA — Vente Oignon</div>
          <div style={{ fontSize:'1.125rem', fontWeight:700, color:'#fff', marginTop:3 }}>Vendre entre le 28 Avril et le 5 Mai 2025</div>
          <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,.7)', marginTop:2 }}>Prix prévu : 220–250 FCFA/kg · Demande nationale forte · +18% vs prix actuel</div>
        </div>
        <div style={{ textAlign:'center', background:'rgba(0,0,0,.25)', borderRadius:10, padding:'8px 16px' }}>
          <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.625rem', color:'var(--gold-lt)' }}>84%</div>
          <div style={{ fontSize:'0.625rem', color:'rgba(255,255,255,.6)' }}>Confiance IA</div>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid-4" style={{ marginBottom:16 }}>
        <StatCard icon="💰" value={prix?.actuel||'185 FCFA'} label="Prix actuel (Thiès)" change="↓ -8% vs sem. passée" accentColor="var(--gold)" />
        <StatCard icon="🏪" value={prix?.optimal||'220 FCFA'} label="Prix optimal prévu IA" change="↑ +19% dans 3 semaines" changeUp accentColor="var(--success)" />
        <StatCard icon="📦" value="17 t" label="Volume offert Thiès" change="Offre élevée actuellement" accentColor="var(--terra)" />
        <StatCard icon="📅" value="28 Avr." label="Date vente recommandée" change="Période haute demande" changeUp accentColor="var(--sky)" />
      </div>

      <div className="grid-2" style={{ marginBottom:16 }}>
        {/* Graphique prix */}
        <Card>
          <CardHeader title="📈 Historique & prévision prix — FCFA/kg" />
          <CardBody>
            <ResponsiveContainer width="100%" height={160}>
              <LineChart data={histoPrix||MOCK_HISTO} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="m" tick={{ fontSize:10, fill:'var(--gray)' }} />
                <YAxis tick={{ fontSize:10, fill:'var(--gray)' }} domain={[150,250]} />
                <Tooltip formatter={v=>[`${v} FCFA/kg`,'Prix']} />
                <Line type="monotone" dataKey="v" stroke="var(--sky)" strokeWidth={2} dot={{ fill:'var(--sky)' }} />
              </LineChart>
            </ResponsiveContainer>
          </CardBody>
        </Card>

        {/* Marchés favorables */}
        <Card>
          <CardHeader title="🏪 Marchés les plus favorables" />
          <CardBody style={{ padding:0 }}>
            <Table headers={['Marché','Distance','Prix/kg','Tendance']}
              rows={[
                ['Dakar (Tilène)','70 km',<strong>225 FCFA</strong>,<span style={{color:'var(--success)',fontWeight:600}}>↑ +18%</span>],
                ['Mbour','45 km',<strong>210 FCFA</strong>,<span style={{color:'var(--success)',fontWeight:600}}>↑ +12%</span>],
                ['Thiès (local)','0 km','185 FCFA',<span style={{color:'var(--terra)',fontWeight:600}}>↓ -8%</span>],
                ['Joal','90 km','195 FCFA',<span style={{color:'var(--gold)',fontWeight:600}}>→ stable</span>],
              ]} />
          </CardBody>
        </Card>
      </div>
    </AppLayout>
  );
}

/* ══════════════ PARCELLES ══════════════ */
export function ParcellesPage() {
  const navigate = useNavigate();
  const { data:parcelles, isLoading } = useParcelles();
  const createMutation = useCreateParcelle();
  const { register, handleSubmit, reset, formState:{errors} } = useForm();
  const [showForm, setShowForm] = useState(false);
  const MOCK = [{id:'1',nom:'Keur Mbaye',superficie:2.0,sol:'Argileux',culture:'Violet de Galmi',semis:'15 Jan 2025',recolte:'5 Mai 2025',cycle:56,rendement:'8.5 t/ha',statut:'actif'},{id:'2',nom:'Nguékokh',superficie:1.2,sol:'Sablonneux',culture:'Pompador',semis:'15 Mai 2025',statut:'preparation'}];
  const parcList = parcelles || MOCK;

  const onSubmit = async (d) => { await createMutation.mutateAsync(d); reset(); setShowForm(false); };

  return (
    <AppLayout title="🗺️ Mes Parcelles Agricoles" subtitle={`${parcList.length} parcelle(s) · Surface totale : ${parcList.reduce((a,p)=>a+(parseFloat(p.superficie)||0),0).toFixed(1)} ha`}>
      <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:16 }}>
        <Button onClick={()=>setShowForm(!showForm)}>+ Ajouter parcelle</Button>
      </div>

      {showForm && (
        <Card style={{ marginBottom:16 }}>
          <CardHeader title="➕ Enregistrer une nouvelle parcelle" />
          <CardBody>
            <form onSubmit={handleSubmit(onSubmit)} noValidate>
              <div className="grid-4" style={{ marginBottom:12 }}>
                <Input label="Nom de la parcelle" placeholder="Ex: Keur Ba" error={errors.nom?.message} {...register('nom',{required:'Obligatoire'})} />
                <Input label="Superficie (ha)" type="number" step="0.1" placeholder="1.5" error={errors.superficie?.message} {...register('superficie',{required:'Obligatoire'})} />
                <Select label="Région" {...register('region',{required:'Obligatoire'})}><option value="">Sélectionner...</option>{['Thiès','Saint-Louis','Casamance','Louga','Diourbel'].map(r=><option key={r}>{r}</option>)}</Select>
                <Select label="Type de sol" {...register('sol')}><option value="">Sélectionner...</option>{['Argileux','Sablonneux','Limoneux','Mixte'].map(s=><option key={s}>{s}</option>)}</Select>
                <Select label="Source d'irrigation" {...register('source_irrig')}><option value="">Sélectionner...</option>{['Forage','Puits','Canal','Réseau SAED'].map(s=><option key={s}>{s}</option>)}</Select>
                <Select label="Système d'irrigation" {...register('systeme_irrig')}><option value="">Sélectionner...</option>{['Goutte-à-goutte','Aspersion','Submersion'].map(s=><option key={s}>{s}</option>)}</Select>
                <div style={{ gridColumn:'1/-1' }}><Input label="Coordonnées GPS (optionnel)" placeholder="14.7869, -16.9605" {...register('gps')} /></div>
              </div>
              <div style={{ display:'flex', gap:8 }}>
                <Button type="submit" loading={createMutation.isPending}>Enregistrer</Button>
                <Button variant="ghost" onClick={()=>setShowForm(false)}>Annuler</Button>
              </div>
            </form>
          </CardBody>
        </Card>
      )}

      {isLoading ? <div style={{textAlign:'center',padding:40}}><Spinner size="lg"/></div> :
       <div className="grid-2">
         {parcList.map((p,i)=>(
           <Card key={i}>
             <CardHeader title={`${p.statut==='actif'?'🌾':'🌿'} ${p.nom}`}
               action={<Badge variant={p.statut==='actif'?'success':'warning'}>{p.statut==='actif'?'En culture':'Préparation'}</Badge>} />
             <CardBody>
               <div style={{ height:160, background:'linear-gradient(135deg,#E8F5E9,#C8E6C9)', borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center', position:'relative', marginBottom:12, overflow:'hidden' }}>
                 <div style={{ position:'absolute', inset:0, backgroundImage:'repeating-linear-gradient(0deg,transparent,transparent 24px,rgba(27,58,31,.05) 24px,rgba(27,58,31,.05) 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,rgba(27,58,31,.05) 24px,rgba(27,58,31,.05) 25px)' }} />
                 <span style={{ fontSize:'2rem', zIndex:1 }}>📍</span>
                 <div style={{ position:'absolute', bottom:8, left:8, background:'rgba(27,58,31,.85)', color:'#fff', padding:'4px 10px', borderRadius:6, fontSize:'0.75rem', fontWeight:600 }}>
                   {p.gps||`${14.7+i*.2}°N, ${16.9}°W`}
                 </div>
               </div>
               <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:8 }}>
                 {[{l:'Superficie',v:`${p.superficie} ha`},{l:'Type de sol',v:p.sol},{l:'Culture',v:`🧅 ${p.culture}`},{l:'Semis',v:p.semis}].map((it,j)=>(
                   <div key={j}><div style={{fontSize:'0.625rem',color:'var(--gray)',textTransform:'uppercase',letterSpacing:.5}}>{it.l}</div><div style={{fontSize:'0.875rem',fontWeight:600,color:'var(--forest)',marginTop:2}}>{it.v}</div></div>
                 ))}
               </div>
               {p.cycle && (
                 <div style={{ marginTop:10 }}>
                   <ProgressBar value={p.cycle} label="Avancement cycle" color="var(--light)" />
                   <div style={{ fontSize:'0.75rem', color:'var(--gray)', marginTop:4 }}>
                     Rendement IA : <strong style={{ color:'var(--forest)' }}>{p.rendement}</strong>
                   </div>
                 </div>
               )}
               <div style={{ display:'flex', gap:8, marginTop:10 }}>
                 <Button size="sm" variant="primary" onClick={()=>navigate(`/parcelles/${p.id}`)}>Voir détails</Button>
                 <Button size="sm" variant="ghost" onClick={()=>navigate(`/parcelles/${p.id}/edit`)}>Modifier</Button>
               </div>
             </CardBody>
           </Card>
         ))}
       </div>
      }
    </AppLayout>
  );
}

/* ══════════════ PRÉVISION IA ══════════════ */
export function PrevisionPage() {
  const navigate = useNavigate();
  const { data:parcelles } = useParcelles();
  const pid = parcelles?.[0]?.id;
  const { data:rendement } = usePrevisionRendement(pid);
  const { data:semis }     = useSemisOptimal(pid);
  const { data:profil }    = useProfilZone('Thiès');
  const REND_DATA = [{m:'Jan',v:0},{m:'Fév',v:0},{m:'Mar',v:2},{m:'Avr',v:5},{m:'Mai',v:8.5}];
  const [refreshing, setRefreshing] = useState(false);

  const handleRefreshPrediction = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1500));
    setRefreshing(false);
  };

  return (
    <AppLayout title="📈 Prévisions & Modèles IA" subtitle="Moteur ML Python · scikit-learn · Variables : T°, ETP, Hygrométrie sol, Vent, Stade phénologique">
      <div style={{ background:'#EFF6FF', border:'1px solid #BFDBFE', borderRadius:8, padding:'10px 14px', fontSize:'0.8125rem', color:'#1E40AF', fontWeight:600, marginBottom:16 }}>
        🤖 Modèles entraînés sur 5 ans de données climatiques sénégalaises · PAS de pluviométrie (saison sèche) — Variables : T°, Évapotranspiration, Hygrométrie sol, Vent
      </div>

      <div className="grid-3" style={{ marginBottom:16 }}>
        {[
          { title:'📦 Prévision Rendement', chip:'Régression', icon:'📊', val:rendement?.valeur||'8.5 t/ha', sub:'Keur Mbaye · Saison 2025', conf:rendement?.confiance||91, model:'Random Forest Regressor', perf:'MAE : 0.42 t/ha · R² : 0.89', vars:'T°, ETP, Hygro. sol, Irrigation, Stade', color:'var(--sky)' },
          { title:'📅 Semis Optimal', chip:'Classification', icon:'✅', val:semis?.fenetre||'15 Mai – 15 Juin', sub:'Nguékokh · Confiance 92%', conf:semis?.confiance||92, model:'Gradient Boosting Classifier', perf:'F1-score : 0.87 · AUC : 0.92', vars:'T° moyenne, ETP, Vent, Calendrier DAPSA', color:'var(--gold)' },
          { title:'🗂️ Profil de Zone', chip:'Clustering', icon:'🌍', val:profil?.nom||'Zone A', sub:'Semi-aride fertile · Cluster 2/5', conf:profil?.confiance||72, model:'K-Means (k=5)', perf:'Silhouette score : 0.72', vars:'T°, ETP, Sol, Rendement historique', color:'var(--terra)' },
        ].map((m,i)=>(
          <Card key={i}>
            <div style={{ background:`${m.color}18`, padding:'14px 20px', borderTop:`3px solid ${m.color}`, display:'flex', alignItems:'center', justifyContent:'space-between' }}>
              <div style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--forest)' }}>{m.title}</div>
              <Badge variant="gray">{m.chip}</Badge>
            </div>
            <CardBody>
              <div style={{ textAlign:'center', padding:'12px 0 8px' }}>
                <div style={{ fontSize:'3rem' }}>{m.icon}</div>
                <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.375rem', color:m.color, marginTop:6 }}>{m.val}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--gray)', marginTop:2 }}>{m.sub}</div>
              </div>
              <ProgressBar value={m.conf} label="Confiance du modèle" color={m.color} />
              <div style={{ marginTop:12, fontSize:'0.75rem', color:'var(--gray)', lineHeight:1.7 }}>
                <div><strong style={{color:'var(--gray-dk)'}}>Modèle :</strong> {m.model}</div>
                <div><strong style={{color:'var(--gray-dk)'}}>Performance :</strong> {m.perf}</div>
                <div><strong style={{color:'var(--gray-dk)'}}>Variables :</strong> {m.vars}</div>
              </div>
              <Button variant="ghost" size="sm" fullWidth style={{ marginTop:10 }} loading={refreshing} onClick={handleRefreshPrediction}>🔄 Relancer prédiction</Button>
            </CardBody>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader title="📉 Évolution prévue du rendement — Saison 2025 (t/ha)" />
        <CardBody>
          <ResponsiveContainer width="100%" height={160}>
            <LineChart data={REND_DATA} margin={{ top:4, right:20, bottom:0, left:-10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
              <XAxis dataKey="m" tick={{ fontSize:11, fill:'var(--gray)' }} />
              <YAxis tick={{ fontSize:11, fill:'var(--gray)' }} domain={[0,10]} />
              <Tooltip formatter={v=>[`${v} t/ha`,'Rendement estimé']} />
              <Line type="monotone" dataKey="v" stroke="var(--light)" strokeWidth={2.5} dot={{ fill:'var(--light)', r:4 }} />
            </LineChart>
          </ResponsiveContainer>
          <div style={{ fontSize:'0.75rem', color:'var(--gray)', marginTop:6 }}>
            Confiance : 91% · Hypothèse : conditions maintenues · Irrigation selon plan IA
          </div>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ PROFIL ══════════════ */
export function ProfilPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { register, handleSubmit } = useForm({ defaultValues: user||{} });
  const [saving, setSaving] = useState(false);
  const [updatingPassword, setUpdatingPassword] = useState(false);
  const [passwordData, setPasswordData] = useState({ newPassword: '', confirmPassword: '' });
  const [notifs, setNotifs] = useState({ stress:true, temperature:true, reco:true, marche:true, sms:false });

  const onSubmit = async (d) => { setSaving(true); await new Promise(r=>setTimeout(r,800)); setSaving(false); };

  const handlePasswordUpdate = async () => {
    if (!passwordData.newPassword || !passwordData.confirmPassword) {
      return;
    }
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      alert('Les mots de passe ne correspondent pas');
      return;
    }
    setUpdatingPassword(true);
    await new Promise(r => setTimeout(r, 1000));
    setUpdatingPassword(false);
    setPasswordData({ newPassword: '', confirmPassword: '' });
  };

  return (
    <AppLayout title="👤 Mon Profil" subtitle="Gérez vos informations, préférences et sécurité">
      <div className="grid-2">
        {/* Infos perso */}
        <Card>
          <CardHeader title="Informations personnelles" />
          <CardBody>
            <div style={{ display:'flex', alignItems:'center', gap:14, marginBottom:18 }}>
              <div style={{ width:56, height:56, borderRadius:'50%', background:'var(--gold)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.375rem', fontWeight:700, color:'var(--dark)', flexShrink:0 }}>
                {(user?.prenom?.[0]||'M')}{(user?.nom?.[0]||'D')}
              </div>
              <div>
                <div style={{ fontSize:'1.125rem', fontWeight:700, color:'var(--forest)' }}>{user?.prenom||'Mamadou'} {user?.nom||'Diallo'}</div>
                <div style={{ fontSize:'0.75rem', color:'var(--gray)' }}>Producteur · {user?.region||'Thiès'} · Inscrit depuis Janv. 2025</div>
              </div>
            </div>
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="grid-2" style={{ marginBottom:12 }}>
                <Input label="Prénom" defaultValue={user?.prenom||'Mamadou'} {...register('prenom')} />
                <Input label="Nom" defaultValue={user?.nom||'Diallo'} {...register('nom')} />
                <Input label="Téléphone" defaultValue={user?.telephone||'+221 77 123 45 67'} {...register('telephone')} />
                <Select label="Région" defaultValue={user?.region||'Thiès'} {...register('region')}>
                  {['Thiès','Saint-Louis','Casamance','Louga','Diourbel'].map(r=><option key={r}>{r}</option>)}
                </Select>
                <Input label="Surface totale (ha)" type="number" defaultValue="3.2" {...register('surface')} />
                <Select label="Source irrigation" {...register('source_irrig')}>
                  {['Forage','Puits','Canal SAED'].map(s=><option key={s}>{s}</option>)}
                </Select>
                <div style={{ gridColumn:'1/-1' }}>
                  <Input label="E-mail" type="email" defaultValue={user?.email||'mamadou.diallo@email.com'} {...register('email')} />
                </div>
              </div>
              <Button type="submit" loading={saving}>Enregistrer les modifications</Button>
            </form>
          </CardBody>
        </Card>

        <div>
          {/* Notifications */}
          <Card style={{ marginBottom:16 }}>
            <CardHeader title="🔔 Préférences de notifications" />
            <CardBody>
              {[
                { key:'stress',  lbl:'Alertes stress hydrique',     sub:'Hygrométrie sol, ETP élevée' },
                { key:'temperature', lbl:'Alertes températures',    sub:'Canicule, gel nocturne' },
                { key:'reco',    lbl:'Nouvelles recommandations',    sub:'Irrigation, semis, traitements' },
                { key:'marche',  lbl:'Alertes marché',              sub:'Variations de prix importantes' },
                { key:'sms',     lbl:'Notifications SMS',           sub:'En plus des notifications web' },
              ].map((n,i)=>(
                <div key={n.key} style={{ padding:'11px 0', borderBottom:i<4?'1px solid var(--border)':'none', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
                  <div>
                    <div style={{ fontSize:'0.875rem', fontWeight:500, color:'var(--gray-dk)' }}>{n.lbl}</div>
                    <div style={{ fontSize:'0.6875rem', color:'var(--gray)', marginTop:1 }}>{n.sub}</div>
                  </div>
                  <Toggle checked={notifs[n.key]} onChange={v=>setNotifs(s=>({...s,[n.key]:v}))} />
                </div>
              ))}
            </CardBody>
          </Card>

          {/* Sécurité */}
          <Card>
            <CardHeader title="🔐 Sécurité" />
            <CardBody>
              <div style={{ marginBottom:12 }}><Input label="Nouveau mot de passe" type="password" placeholder="Laisser vide pour conserver" value={passwordData.newPassword} onChange={(e) => setPasswordData(s => ({...s, newPassword: e.target.value}))} /></div>
              <div style={{ marginBottom:16 }}><Input label="Confirmer" type="password" placeholder="Répétez le nouveau mot de passe" value={passwordData.confirmPassword} onChange={(e) => setPasswordData(s => ({...s, confirmPassword: e.target.value}))} /></div>
              <Button loading={updatingPassword} onClick={handlePasswordUpdate}>Mettre à jour</Button>
              <div style={{ marginTop:12, fontSize:'0.6875rem', color:'var(--gray)' }}>🔒 Dernière connexion : Aujourd'hui à 08h30 · Thiès, Sénégal</div>
            </CardBody>
          </Card>
        </div>
      </div>
    </AppLayout>
  );
}
