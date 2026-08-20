import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth }  from '../../contexts/AuthContext';
import AppLayout    from '../layout/AppLayout';
import { StatCard, Card, CardHeader, CardBody, Badge, ProgressBar, AlertBanner, Button, Spinner, EmptyState } from '../ui';
import { useClimatActuel, useRecommandations, useParcelles, useAlertesActives, useBesoinIrrigation } from '../../hooks/useData';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';

/* ── Cycle de production ── */
const ETAPES = [
  { label:'Préparation\nsol', done:true },
  { label:'Semis\n15 Jan', done:true },
  { label:'Germination', done:true },
  { label:'Grossissement\n▶ Actuel', active:true },
  { label:'Maturation', todo:true },
  { label:'Récolte\n5 Mai', todo:true },
];

export default function DashboardPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [planningIrrigation, setPlanningIrrigation] = React.useState(false);
  const [postponingReco, setPostponingReco] = React.useState(false);
  const today    = format(new Date(), "EEEE d MMMM yyyy", { locale:fr });

  const { data:climat,   isLoading:lClimat  } = useClimatActuel(user?.region || 'Thiès');
  const { data:recos,    isLoading:lReco    } = useRecommandations(user?.id);
  const { data:parcelles,isLoading:lParc    } = useParcelles();
  const { data:alertes,  isLoading:lAlerte  } = useAlertesActives();
  const parcelleActive = parcelles?.[0];
  const { data:besoin } = useBesoinIrrigation(parcelleActive?.id);

  const recoCount    = recos?.filter(r=>!r.appliquee)?.length || 0;
  const alerteCount  = alertes?.filter(a=>!a.traitee)?.length || 0;
  const premiereReco = recos?.[0];

  const handlePlanIrrigation = async () => {
    setPlanningIrrigation(true);
    await new Promise(r => setTimeout(r, 1000));
    setPlanningIrrigation(false);
  };

  const handlePostponeReco = async () => {
    setPostponingReco(true);
    await new Promise(r => setTimeout(r, 500));
    setPostponingReco(false);
  };

  return (
    <AppLayout
      title="Tableau de bord"
      subtitle={`Bonjour ${user?.prenom || ''} · ${today} · ${user?.region || 'Thiès'}, Sénégal · Saison sèche`}
    >
      {/* ── KPIs ── */}
      <div className="grid-4" style={{ marginBottom:20 }}>
        <StatCard icon="🌱" value={parcelles?.length || 0}    label="Parcelles actives"        change="↑ 1 ajoutée ce mois" changeUp accentColor="var(--light)"  loading={lParc} />
        <StatCard icon="📦" value="8.5 t/ha"                  label="Rendement prévu (IA)"     change="↑ +6% vs saison passée" changeUp accentColor="var(--gold)" />
        <StatCard icon="💧" value={besoin ? `${besoin.dose}mm/j` : '–'} label="Irrigation conseillée"  change="ETc = ETP × Kc (0.85)" accentColor="var(--irrig)" />
        <StatCard icon="🌡️" value={climat ? `${Math.round(climat.temp)}°C` : '–'} label="Température actuelle" change={alerteCount>0?`${alerteCount} alerte(s) active(s)`:''} accentColor="var(--evapo)" loading={lClimat} />
      </div>

      {/* ── Météo + Recommandation ── */}
      <div className="grid-2" style={{ marginBottom:16 }}>
        {/* Conditions actuelles */}
        <Card>
          <CardHeader title="☀️ Conditions actuelles — Thiès"
            action={<Button variant="ghost" size="sm" onClick={()=>navigate('/climat')}>Détail →</Button>} />
          <CardBody>
            {lClimat ? <div style={{ textAlign:'center', padding:20 }}><Spinner size="md" /></div> : (
              <>
                <div style={{ display:'flex', alignItems:'center', gap:16, paddingBottom:14 }}>
                  <span style={{ fontSize:'3rem' }}>{climat?.icon || '⛅'}</span>
                  <div>
                    <div style={{ fontFamily:'var(--ff-head)', fontSize:'3rem', color:'var(--forest)', lineHeight:1 }}>{Math.round(climat?.temp || 34)}°C</div>
                    <div style={{ fontSize:'0.875rem', color:'var(--forest)', fontWeight:600 }}>Thiès, Sénégal</div>
                    <div style={{ fontSize:'0.75rem', color:'var(--gray)' }}>Saison sèche · {climat?.description || 'Partiellement nuageux'}</div>
                  </div>
                </div>
                {/* 4 indicateurs hydriques */}
                <div style={{ display:'grid', gridTemplateColumns:'repeat(4,1fr)', gap:8 }}>
                  {[
                    { v:`${besoin?.dose||25}mm`, l:'💧 Irrigation/j', color:'var(--irrig)', bg:'#E8F8F5', border:'#9BE8D8' },
                    { v:`${climat?.etp||6.2}mm`, l:'🌬️ ETP', color:'var(--evapo)', bg:'#FEF3E2', border:'#FBD09A' },
                    { v:`${climat?.hygro||42}%`, l:'🌿 Hygro. sol', color:'var(--hygro)', bg:'#EAF4E8', border:'#9DC49B' },
                    { v:'Moyen', l:'⚠️ Stress', color:'var(--stress)', bg:'#FDF0EB', border:'#E8A98A' },
                  ].map((it,i)=>(
                    <div key={i} style={{ background:it.bg, border:`1.5px solid ${it.border}`, borderRadius:9, padding:10, textAlign:'center' }}>
                      <div style={{ fontSize:'1rem', fontWeight:700, color:it.color }}>{it.v}</div>
                      <div style={{ fontSize:'0.625rem', color:'var(--gray)', marginTop:2 }}>{it.l}</div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </CardBody>
        </Card>

        {/* Recommandation du jour */}
        <Card>
          <CardHeader title="💡 Recommandation du Jour"
            action={<Button variant="ghost" size="sm" onClick={()=>navigate('/recommandations')}>Toutes ({recoCount}) →</Button>} />
          <CardBody>
            {lReco ? <div style={{ textAlign:'center', padding:20 }}><Spinner /></div> :
             recos?.length === 0 ? <EmptyState icon="✅" title="Aucune recommandation active" description="Tout va bien pour vos parcelles !" /> :
            (
              <div style={{ background:'#E8F8F5', borderRadius:10, padding:14, border:'1.5px solid #9BE8D8' }}>
                <Badge variant="irrig">💧 Irrigation — Priorité haute</Badge>
                <div style={{ fontSize:'0.875rem', fontWeight:700, color:'var(--forest)', marginTop:8, marginBottom:4 }}>
                  {premiereReco?.titre || 'Irrigation urgente — Stress hydrique détecté'}
                </div>
                <div style={{ fontSize:'0.75rem', color:'var(--gray)', lineHeight:1.55 }}>
                  {premiereReco?.description || 'Hygrométrie sol : 42% (< seuil 45%). Irriguer 25mm ce soir entre 18h et 20h.'}
                </div>
                <div style={{ fontSize:'0.625rem', color:'var(--gray-lt)', marginTop:6, fontFamily:'var(--ff-mono)' }}>
                  🤖 Confiance : {premiereReco?.confiance || 91}% · {premiereReco?.age || 'Il y a 2h'}
                </div>
                <div style={{ display:'flex', gap:8, marginTop:10 }}>
                  <Button size="sm" variant="irrig" loading={planningIrrigation} onClick={handlePlanIrrigation}>✓ Irrigation planifiée</Button>
                  <Button size="sm" variant="ghost" loading={postponingReco} onClick={handlePostponeReco}>Reporter</Button>
                </div>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      {/* ── Cycle de production ── */}
      {parcelleActive && (
        <Card style={{ marginBottom:16 }}>
          <CardHeader
            title={`🌾 Cycle de production — ${parcelleActive?.nom || 'Parcelle principale'}`}
            action={<Badge variant="gold">Semaine 9/16 · Grossissement</Badge>}
          />
          <CardBody>
            <div style={{ display:'flex', alignItems:'center', gap:0 }}>
              {ETAPES.map((e,i)=>(
                <div key={i} style={{ flex:1, textAlign:'center', position:'relative' }}>
                  {i < ETAPES.length-1 && (
                    <div style={{ position:'absolute', top:14, left:'50%', right:'-50%', height:2, background:e.done?'var(--light)':'var(--border)', zIndex:0 }} />
                  )}
                  <div style={{
                    width:28, height:28, borderRadius:'50%', margin:'0 auto 6px',
                    display:'flex', alignItems:'center', justifyContent:'center',
                    fontSize:'0.75rem', fontWeight:700, position:'relative', zIndex:1,
                    background: e.done?'var(--light)':e.active?'var(--gold)':'var(--border)',
                    color: (e.done||e.active)?'#fff':'var(--gray)',
                  }}>
                    {e.done ? '✓' : i+1}
                  </div>
                  <div style={{ fontSize:'0.625rem', color:e.active?'var(--gold)':e.done?'var(--forest)':'var(--gray)', whiteSpace:'pre-line', lineHeight:1.3 }}>
                    {e.label}
                  </div>
                </div>
              ))}
            </div>
            <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.6875rem', color:'var(--gray)', margin:'12px 0 4px' }}>
              <span>15 Janvier 2025</span>
              <span style={{ fontWeight:600, color:'var(--gold)' }}>Récolte prévue : 5 Mai 2025</span>
            </div>
            <ProgressBar value={56} label="Avancement du cycle" color="var(--light)" />
          </CardBody>
        </Card>
      )}

      {/* ── Alertes actives ── */}
      {alerteCount > 0 && (
        <div>
          {alertes?.filter(a=>!a.traitee).slice(0,2).map((alerte,i)=>(
            <AlertBanner key={i}
              type={alerte.severite==='haute'?'danger':'warning'}
              icon={alerte.type==='temperature'?'🌡️':'💧'}
              title={alerte.titre}
              description={alerte.description}
              time={`Il y a ${alerte.age || '1h'} · Sévérité : ${(alerte.severite||'').toUpperCase()}`}
              actions={
                <Button size="sm" variant="primary" onClick={()=>navigate('/alertes')}>Voir les alertes</Button>
              }
            />
          ))}
        </div>
      )}
    </AppLayout>
  );
}
