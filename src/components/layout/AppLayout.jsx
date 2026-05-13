import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth }  from '../../contexts/AuthContext';
import { useStore } from '../../store/useStore';
import { useAlertesActives } from '../../hooks/useData';

/* ── Navigation configs ── */
const PROD_NAV = [
  { sec: 'PRINCIPAL' },
  { key:'dashboard',  path:'/dashboard',      icon:'📊', label:'Tableau de bord' },
  { key:'climat',     path:'/climat',          icon:'☀️', label:'Climat & Irrigation' },
  { key:'reco',       path:'/recommandations', icon:'💡', label:'Recommandations', alert:true },
  { key:'alertes',    path:'/alertes',         icon:'🔔', label:'Alertes', alert:true },
  { sec: 'PRODUCTION' },
  { key:'parcelles',  path:'/parcelles',       icon:'🗺️', label:'Mes Parcelles' },
  { key:'prevision',  path:'/prevision',       icon:'📈', label:'Prévision IA' },
  { key:'marche',     path:'/marche',          icon:'🛒', label:'Marché & Prix' },
  { sec: 'COMPTE' },
  { key:'profil',     path:'/profil',          icon:'👤', label:'Mon Profil' },
];

const ADMIN_NAV = [
  { sec: 'TABLEAU DE BORD' },
  { key:'a-dash',     path:'/admin',           icon:'📊', label:'Vue générale' },
  { key:'a-users',    path:'/admin/users',     icon:'👥', label:'Utilisateurs' },
  { key:'a-regles',   path:'/admin/regles',    icon:'📋', label:'Règles de décision' },
  { key:'a-rapports', path:'/admin/rapports',  icon:'📊', label:'Rapports & Stats' },
  { sec: 'SYSTÈME' },
  { key:'a-ia',       path:'/admin/ia',        icon:'🧠', label:'Configuration IA' },
  { key:'a-sante',    path:'/admin/sante',     icon:'🔧', label:'Santé système' },
];

/* ════════ SIDEBAR ════════ */
const Sidebar = ({ isAdmin }) => {
  const { user, logout }           = useAuth();
  const { sidebarOpen, closeSidebar } = useStore();
  const { data: alertes }          = useAlertesActives();
  const alertCount = alertes?.filter(a => !a.traitee).length || 0;
  const navigate = useNavigate();
  const nav = isAdmin ? ADMIN_NAV : PROD_NAV;

  const sbStyle = {
    width: 'var(--sidebar-w)', flexShrink:0,
    background: isAdmin ? 'var(--dark)' : 'var(--forest)',
    display:'flex', flexDirection:'column', overflowY:'auto',
    borderRight:'1px solid rgba(200,164,53,.15)', zIndex:100,
    transition:'transform .25s ease',
  };

  return (
    <>
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}}
            onClick={closeSidebar}
            style={{ position:'fixed', inset:0, background:'rgba(0,0,0,.4)', zIndex:99, display:'none' }}
            className="sb-overlay"
          />
        )}
      </AnimatePresence>

      <aside style={sbStyle} className={`sidebar ${sidebarOpen ? 'sidebar--open' : ''}`}>
        {/* Logo */}
        <div style={{ padding:'18px 16px 14px' }}>
          <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.0625rem', color:'var(--gold)' }}>
            {isAdmin ? '⚙️' : '🌿'} AGRI-INTEL IA
          </div>
          <div style={{ fontSize:'0.625rem', color:'rgba(255,255,255,.35)', textTransform:'uppercase', letterSpacing:2, marginTop:3 }}>
            {isAdmin ? 'Administration' : 'Espace Producteur'}
          </div>
        </div>

        {/* Profile */}
        <div style={{ margin:'0 12px 14px', background:'rgba(255,255,255,.07)', borderRadius:10, padding:11, display:'flex', alignItems:'center', gap:9 }}>
          <div style={{ width:38, height:38, borderRadius:'50%', background: isAdmin?'var(--terra)':'var(--gold)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, color: isAdmin?'#fff':'var(--dark)', flexShrink:0 }}>
            {(user?.prenom?.[0]||'U')}{(user?.nom?.[0]||'')}
          </div>
          <div>
            <div style={{ fontSize:'0.8125rem', fontWeight:600, color:'#fff' }}>{user?.prenom} {user?.nom}</div>
            <div style={{ fontSize:'0.625rem', color: isAdmin?'rgba(184,90,42,.9)':'var(--gold-lt)', textTransform:'uppercase', letterSpacing:.8, marginTop:1 }}>
              {isAdmin ? 'ADMINISTRATEUR' : `${(user?.role||'').toUpperCase()} · ${user?.region||'Thiès'}`}
            </div>
          </div>
        </div>

        {/* Nav */}
        <nav style={{ padding:'0 12px', flex:1 }}>
          {nav.map((item, i) => {
            if (item.sec) return (
              <div key={i} style={{ fontSize:'0.5625rem', color:'rgba(255,255,255,.28)', textTransform:'uppercase', letterSpacing:1.8, padding:'8px 6px 3px', marginTop:4 }}>
                {item.sec}
              </div>
            );
            const count = item.alert ? alertCount : 0;
            return (
              <NavLink key={item.key} to={item.path} end={item.path==='/admin'}
                onClick={closeSidebar}
                style={({ isActive }) => ({
                  display:'flex', alignItems:'center', gap:10,
                  padding:'9px 12px', borderRadius:8, marginBottom:2,
                  fontSize:'0.8125rem', fontWeight:500, textDecoration:'none',
                  background: isActive ? 'rgba(200,164,53,.18)' : 'transparent',
                  color: isActive ? 'var(--gold-lt)' : 'rgba(255,255,255,.62)',
                  transition:'var(--transition)',
                })}
              >
                <span style={{ width:18, textAlign:'center', fontSize:'0.9375rem' }}>{item.icon}</span>
                <span style={{ flex:1 }}>{item.label}</span>
                {count > 0 && (
                  <span style={{ background:'var(--terra)', color:'#fff', fontSize:10, padding:'2px 6px', borderRadius:10, fontWeight:700 }}>{count}</span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer */}
        <div style={{ padding:12, borderTop:'1px solid rgba(255,255,255,.07)' }}>
          <button onClick={() => { logout(); navigate('/login'); }}
            style={{ display:'flex', alignItems:'center', gap:10, padding:'9px 12px', borderRadius:8, width:'100%', border:'none', background:'transparent', fontSize:'0.8125rem', color:'rgba(255,255,255,.55)', cursor:'pointer' }}>
            <span style={{ width:18, textAlign:'center' }}>🚪</span> Déconnexion
          </button>
        </div>
      </aside>
    </>
  );
};

/* ════════ TOPBAR ════════ */
const Topbar = ({ title, subtitle, isAdmin }) => {
  const { user }                     = useAuth();
  const { toggleSidebar }            = useStore();
  const { data: alertes }            = useAlertesActives();
  const alertCount = alertes?.filter(a => !a.traitee).length || 0;
  const navigate   = useNavigate();

  return (
    <header style={{
      height:'var(--header-h)', background:'#fff',
      borderBottom: isAdmin ? '2px solid var(--gold)' : '1px solid var(--border)',
      display:'flex', alignItems:'center', padding:'0 24px', gap:14, flexShrink:0, zIndex:10,
    }}>
      <button onClick={toggleSidebar} className="burger-btn"
        style={{ display:'none', background:'none', border:'none', fontSize:'1.25rem', cursor:'pointer', color:'var(--gray-dk)', padding:4 }}>
        ☰
      </button>
      <div style={{ flex:1, minWidth:0 }}>
        <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.1875rem', color:'var(--forest)', whiteSpace:'nowrap', overflow:'hidden', textOverflow:'ellipsis' }}>{title}</div>
        {subtitle && <div style={{ fontSize:'0.75rem', color:'var(--gray)', marginTop:1 }}>{subtitle}</div>}
      </div>
      <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0 }}>
        {isAdmin && (
          <span style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--success)', background:'#ecfdf5', padding:'4px 10px', borderRadius:6, border:'1px solid #a7f3d0' }}>
            ● Système actif
          </span>
        )}
        <button onClick={() => navigate(isAdmin?'/admin':'/alertes')}
          style={{ width:36, height:36, borderRadius:8, border:'1px solid var(--border)', background:'var(--off-white)', display:'flex', alignItems:'center', justifyContent:'center', cursor:'pointer', fontSize:'1rem', position:'relative' }}>
          🔔
          {alertCount > 0 && (
            <span style={{ position:'absolute', top:4, right:4, minWidth:16, height:16, borderRadius:8, background:'var(--terra)', color:'#fff', fontSize:10, fontWeight:700, border:'1.5px solid #fff', display:'flex', alignItems:'center', justifyContent:'center', padding:'0 3px' }}>
              {alertCount > 9 ? '9+' : alertCount}
            </span>
          )}
        </button>
        <div style={{ width:36, height:36, borderRadius:'50%', background: isAdmin?'var(--terra)':'var(--gold)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:13, fontWeight:700, color: isAdmin?'#fff':'var(--dark)' }}>
          {(user?.prenom?.[0]||'U')}{(user?.nom?.[0]||'')}
        </div>
      </div>
    </header>
  );
};

/* ════════ APP LAYOUT ════════ */
const AppLayout = ({ children, title, subtitle, isAdmin=false }) => (
  <div style={{ display:'flex', height:'100vh', overflow:'hidden' }}>
    <Sidebar isAdmin={isAdmin} />
    <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden', minWidth:0 }}>
      <Topbar title={title} subtitle={subtitle} isAdmin={isAdmin} />
      <main style={{ flex:1, overflowY:'auto', padding:22, background:'var(--off-white)' }}>
        <motion.div initial={{ opacity:0, y:8 }} animate={{ opacity:1, y:0 }} transition={{ duration:.25 }}>
          {children}
        </motion.div>
      </main>
    </div>
    <style>{`
      @media(max-width:768px){
        .sidebar{position:fixed!important;top:0;left:0;bottom:0;transform:translateX(-100%);}
        .sidebar--open{transform:translateX(0)!important;}
        .sb-overlay{display:block!important;}
        .burger-btn{display:flex!important;}
      }
    `}</style>
  </div>
);

export default AppLayout;
