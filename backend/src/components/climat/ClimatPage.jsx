import React from 'react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import AppLayout from '../layout/AppLayout';
import { Card, CardHeader, CardBody, Button, Spinner, ProgressBar } from '../ui';
import { useAuth } from '../../contexts/AuthContext';
import { useClimatActuel, useForecast7j, useHistoETP, useHistoHygro, usePlanIrrigation } from '../../hooks/useData';
import { useStore } from '../../store/useStore';

/* Données mock pour démo (remplacées par API en prod) */
const MOCK_ETP = [
  {j:'J-30',v:4.8},{j:'J-25',v:5.1},{j:'J-20',v:5.5},{j:'J-15',v:5.7},
  {j:'J-10',v:5.9},{j:'J-5',v:6.1},{j:'Auj.',v:6.2},
];
const MOCK_HYGRO = [
  {j:'J-30',v:64},{j:'J-25',v:60},{j:'J-20',v:56},{j:'J-15',v:52},
  {j:'J-10',v:48},{j:'J-5',v:44},{j:'Auj.',v:42},
];
const JOURS = ['Auj.','Jeu.','Ven.','Sam.','Dim.','Lun.','Mar.'];
const ICONES = ['⛅','☀️','🌡️','🌤️','☀️','⛅','☀️'];
const TEMPS  = [34,37,41,35,33,31,33];

export default function ClimatPage() {
  const { user } = useAuth();
  const { parcelleActive } = useStore();
  const zone = user?.region || 'Thiès';

  const { data:climat, isLoading:lC } = useClimatActuel(zone);
  const { data:plan }                 = usePlanIrrigation(parcelleActive?.id);
  const { data:etpHisto }             = useHistoETP(zone, 30);
  const { data:hygroHisto }           = useHistoHygro(parcelleActive?.id, 30);

  const etpData   = etpHisto   || MOCK_ETP;
  const hygroData = hygroHisto || MOCK_HYGRO;

  return (
    <AppLayout title="☀️ Climat & Gestion de l'Irrigation"
      subtitle="Source : OpenWeatherMap · Saison sèche — Culture oignon · Variables : T°, ETP, Hygrométrie sol, Vent">

      {/* Bannière conseil irrigation IA */}
      <div style={{ background:'linear-gradient(135deg,var(--irrig),#065F46)', borderRadius:12, padding:'16px 20px', display:'flex', alignItems:'center', gap:16, marginBottom:16 }}>
        <span style={{ fontSize:'2rem' }}>💧</span>
        <div style={{ flex:1 }}>
          <div style={{ fontSize:'0.875rem', fontWeight:700, color:'#fff', marginBottom:2 }}>🤖 Conseil Irrigation IA — Aujourd'hui</div>
          <div style={{ fontSize:'0.75rem', color:'rgba(255,255,255,.8)' }}>
            Phase grossissement bulbe · ETc = {climat?.etp||6.2}mm/j · Kc oignon = 0.85 · Sol argileux rétention 60%
          </div>
        </div>
        <div style={{ textAlign:'center', background:'rgba(0,0,0,.2)', borderRadius:10, padding:'8px 16px' }}>
          <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.75rem', color:'var(--gold-lt)' }}>{plan?.dose||25}mm</div>
          <div style={{ fontSize:'0.6875rem', color:'rgba(255,255,255,.7)' }}>à irriguer ce soir</div>
        </div>
      </div>

      {/* Conditions actuelles */}
      <Card style={{ marginBottom:16 }}>
        <CardBody>
          {lC ? <div style={{ textAlign:'center', padding:24 }}><Spinner size="lg" /></div> : (
            <>
              <div style={{ display:'flex', alignItems:'center', gap:20, paddingBottom:18 }}>
                <span style={{ fontSize:'4rem' }}>⛅</span>
                <div style={{ flex:1 }}>
                  <div style={{ fontFamily:'var(--ff-head)', fontSize:'3.5rem', color:'var(--forest)', lineHeight:1 }}>{Math.round(climat?.temp||34)}°C</div>
                  <div style={{ fontSize:'1rem', fontWeight:700, color:'var(--forest)' }}>Thiès, Sénégal</div>
                  <div style={{ fontSize:'0.8125rem', color:'var(--gray)' }}>Partiellement nuageux · Ressentie {Math.round((climat?.temp||34)+3)}°C · Saison sèche</div>
                  {(climat?.temp||34) > 38 && (
                    <div style={{ fontSize:'0.8125rem', color:'var(--terra)', fontWeight:600, marginTop:4 }}>⚠️ UV élevé — Éviter irrigation foliaire 11h–16h</div>
                  )}
                </div>
                <div style={{ textAlign:'right' }}>
                  <div style={{ fontSize:'0.75rem', color:'var(--gray)' }}>Min / Max</div>
                  <div style={{ fontSize:'1.25rem', fontWeight:700, color:'var(--forest)' }}>{Math.round((climat?.temp||34)-8)}° / {Math.round((climat?.temp||34)+5)}°</div>
                </div>
              </div>
              {/* 6 indicateurs — sans pluviométrie */}
              <div style={{ display:'grid', gridTemplateColumns:'repeat(6,1fr)', gap:8 }}>
                {[
                  { v:`${plan?.dose||25}mm/j`, l:'💧 Irrigation', c:'var(--irrig)', bg:'#E8F8F5', b:'#9BE8D8' },
                  { v:`${climat?.etp||6.2}mm`, l:'🌬️ ETP',        c:'var(--evapo)', bg:'#FEF3E2', b:'#FBD09A' },
                  { v:`${climat?.hygro||42}%`, l:'🌿 Hygro. sol',  c:'var(--hygro)', bg:'#EAF4E8', b:'#9DC49B' },
                  { v:`${climat?.humidite||58}%`, l:'💨 Humidité air', c:'var(--sky)',  bg:'#EBF5FB', b:'#9BC8E0' },
                  { v:`${climat?.vent||12}km/h`, l:'🌬️ Vent NE',  c:'var(--gray)',  bg:'var(--off-white)', b:'var(--border)' },
                  { v:'Moyen', l:'⚠️ Stress hydrique', c:'var(--stress)', bg:'#FDF0EB', b:'#E8A98A' },
                ].map((it,i)=>(
                  <div key={i} style={{ background:it.bg, border:`1.5px solid ${it.b}`, borderRadius:9, padding:10, textAlign:'center' }}>
                    <div style={{ fontSize:'1rem', fontWeight:700, color:it.c }}>{it.v}</div>
                    <div style={{ fontSize:'0.5625rem', color:'var(--gray)', marginTop:2 }}>{it.l}</div>
                  </div>
                ))}
              </div>
            </>
          )}
        </CardBody>
      </Card>

      {/* Prévisions 7j */}
      <Card style={{ marginBottom:16 }}>
        <CardHeader title="📅 Prévisions 7 jours — Températures" />
        <CardBody>
          <div style={{ display:'flex', gap:8, overflowX:'auto' }}>
            {JOURS.map((j,i)=>(
              <div key={i} style={{
                flexShrink:0, background:i===0?'var(--forest)':'var(--off-white)',
                borderRadius:9, padding:'9px 16px', textAlign:'center', minWidth:120,
              }}>
                <div style={{ fontSize:'0.75rem', fontWeight:600, color:i===0?'var(--gold-lt)':'var(--gray)' }}>{j}</div>
                <div style={{ fontSize:'1.375rem', margin:'4px 0' }}>{ICONES[i]}</div>
                <div style={{ fontSize:'0.9375rem', fontWeight:700, color:i===0?'#fff':TEMPS[i]>38?'var(--terra)':'var(--forest)' }}>{TEMPS[i]}°</div>
              </div>
            ))}
          </div>
          {TEMPS.some(t=>t>38) && (
            <div style={{ fontSize:'0.75rem', color:'var(--terra)', fontWeight:600, marginTop:10 }}>
              ⚠️ {JOURS[TEMPS.findIndex(t=>t>38)]} : {Math.max(...TEMPS)}°C prévu — Irriguer avant 7h ou après 19h, réduire dose à 15mm
            </div>
          )}
        </CardBody>
      </Card>

      {/* Graphiques ETP + Hygrométrie */}
      <div className="grid-2" style={{ marginBottom:16 }}>
        <Card>
          <CardHeader title="🌬️ Évapotranspiration — 30 jours (mm/j)" />
          <CardBody>
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={etpData} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="j" tick={{ fontSize:10, fill:'var(--gray)' }} />
                <YAxis tick={{ fontSize:10, fill:'var(--gray)' }} />
                <Tooltip formatter={v=>[`${v}mm/j`,'ETP']} />
                <Bar dataKey="v" fill="var(--evapo)" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
            <div style={{ fontSize:'0.6875rem', color:'var(--terra)', marginTop:6, fontWeight:600 }}>
              ⬆️ Tendance croissante — Augmenter les doses d'irrigation progressivement
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="🌿 Hygrométrie du sol — 30 jours (%)" />
          <CardBody>
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={hygroData} margin={{ top:4, right:4, bottom:0, left:-20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="j" tick={{ fontSize:10, fill:'var(--gray)' }} />
                <YAxis domain={[30,80]} tick={{ fontSize:10, fill:'var(--gray)' }} />
                <Tooltip formatter={v=>[`${v}%`,'Hygro. sol']} />
                <Area type="monotone" dataKey="v" stroke="var(--hygro)" fill="var(--hygro)" fillOpacity={0.15} strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
            <div style={{ fontSize:'0.6875rem', color:'var(--terra)', marginTop:6, fontWeight:600 }}>
              ⚠️ {hygroData[hygroData.length-1]?.v||42}% — Seuil critique : 45% · Irrigation urgente recommandée
            </div>
          </CardBody>
        </Card>
      </div>

      {/* Plan irrigation 7 jours */}
      <Card>
        <CardHeader title="📅 Plan d'irrigation recommandé — 7 prochains jours" />
        <CardBody>
          <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
            <div>
              <div style={{ fontSize:'0.8125rem', color:'var(--gray-dk)', fontWeight:600, marginBottom:10 }}>
                Niveau de stress actuel : <span style={{ color:'var(--warning)' }}>MOYEN (42%)</span>
              </div>
              <div style={{ height:14, borderRadius:7, background:'linear-gradient(to right,#27AE60,#F39C12,#E74C3C)', position:'relative', marginBottom:6 }}>
                <div style={{ position:'absolute', top:-3, left:'52%', width:4, height:20, background:'var(--dark)', borderRadius:2, transform:'translateX(-50%)' }} />
              </div>
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.625rem', color:'var(--gray)' }}>
                <span>🟢 Optimal (&gt;60%)</span><span>🟡 Attention (45–60%)</span><span>🔴 Critique (&lt;45%)</span>
              </div>
            </div>
            <div>
              <table style={{ width:'100%', fontSize:'0.8125rem', borderCollapse:'collapse' }}>
                <thead>
                  <tr>{['Jour','Dose','Heure','Note'].map(h=>(
                    <th key={h} style={{ padding:'5px 8px', textAlign:'left', color:'var(--gray)', background:'var(--off-white)', fontSize:'0.6875rem', fontWeight:700, textTransform:'uppercase', letterSpacing:.5 }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {[
                    {j:'Mer.',dose:'25mm',h:'18h–20h',n:'Urgente',c:'var(--irrig)'},
                    {j:'Jeu.',dose:'20mm',h:'6h–8h',n:'Standard',c:'var(--gray-dk)'},
                    {j:'Ven.',dose:'15mm',h:'5h30–7h',n:'Canicule',c:'var(--terra)'},
                    {j:'Sam.',dose:'22mm',h:'18h–20h',n:'Reprise',c:'var(--gray-dk)'},
                  ].map((r,i)=>(
                    <tr key={i} style={{ borderBottom:'1px solid var(--border)' }}>
                      <td style={{ padding:'5px 8px' }}>{r.j}</td>
                      <td style={{ padding:'5px 8px', fontWeight:700, color:r.c }}>{r.dose}</td>
                      <td style={{ padding:'5px 8px', fontFamily:'var(--ff-mono)', fontSize:'0.75rem' }}>{r.h}</td>
                      <td style={{ padding:'5px 8px', color:r.c, fontWeight:600 }}>{r.n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </CardBody>
      </Card>
    </AppLayout>
  );
}
