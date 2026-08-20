import React from 'react';
import { motion } from 'framer-motion';
import clsx from 'clsx';

/* ════════ BUTTON ════════ */
export const Button = ({ children, variant='primary', size='md', loading=false, fullWidth=false, className, onClick, type='button', disabled, style, ...p }) => {
  const cls = {
    display:'inline-flex', alignItems:'center', justifyContent:'center', gap:8,
    border:'none', borderRadius:'var(--radius-sm)', fontWeight:600, fontFamily:'var(--ff-body)',
    transition:'var(--transition)', cursor:disabled||loading?'not-allowed':'pointer',
    opacity:disabled||loading?0.55:1, whiteSpace:'nowrap', width:fullWidth?'100%':'auto',
    padding: size==='lg'?'13px 28px':size==='sm'?'6px 14px':'10px 20px',
    fontSize: size==='lg'?'0.9375rem':size==='sm'?'0.8125rem':'0.875rem',
    background: variant==='primary'?'var(--forest)':variant==='gold'?'var(--gold)':variant==='danger'?'var(--danger)':variant==='irrig'?'var(--irrig)':'transparent',
    color: variant==='gold'?'var(--dark)':variant==='ghost'||variant==='secondary'?'var(--gray-dk)':'#fff',
    border: variant==='ghost'||variant==='secondary'?'1.5px solid var(--border)':'none',
  };
  return (
    <button type={type} onClick={onClick} disabled={disabled||loading} style={{...cls,...style}} className={className} {...p}>
      {loading && <Spinner size="sm" color="white" />}
      {children}
    </button>
  );
};

/* ════════ CARD ════════ */
export const Card = ({ children, className, accentColor, style, ...p }) => (
  <div className={className} style={{
    background:'var(--white)', borderRadius:'var(--radius)',
    border:'1px solid var(--border)', boxShadow:'var(--shadow)',
    overflow:'hidden', position:'relative',
    borderTop: accentColor ? `3px solid ${accentColor}` : undefined,
    ...style
  }} {...p}>
    {children}
  </div>
);

export const CardHeader = ({ title, subtitle, action }) => (
  <div style={{ padding:'14px 20px', borderBottom:'1px solid var(--border)', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12 }}>
    <div>
      {title    && <div style={{ fontSize:'0.875rem', fontWeight:600, color:'var(--forest)' }}>{title}</div>}
      {subtitle && <div style={{ fontSize:'0.75rem',  color:'var(--gray)', marginTop:2 }}>{subtitle}</div>}
    </div>
    {action}
  </div>
);

export const CardBody = ({ children, style }) => (
  <div style={{ padding:'18px 20px', ...style }}>{children}</div>
);

/* ════════ BADGE ════════ */
const badgeColors = {
  default:  { bg:'var(--cream)',   color:'var(--forest)' },
  success:  { bg:'#dcfce7',        color:'#166534' },
  danger:   { bg:'#fee2e2',        color:'#991b1b' },
  warning:  { bg:'#fef3c7',        color:'#92400e' },
  info:     { bg:'#dbeafe',        color:'#1e40af' },
  irrig:    { bg:'#d1faf5',        color:'#065f46' },
  gold:     { bg:'#fef9e7',        color:'#7d6608' },
  gray:     { bg:'#f3f4f6',        color:'#6b7280' },
};
export const Badge = ({ children, variant='default', dot, size='md' }) => {
  const c = badgeColors[variant] || badgeColors.default;
  return (
    <span style={{
      display:'inline-flex', alignItems:'center', gap:5,
      padding: size==='sm'?'2px 8px':'3px 10px',
      fontSize: size==='sm'?'0.6875rem':'0.75rem',
      fontWeight:600, borderRadius:20, whiteSpace:'nowrap',
      background:c.bg, color:c.color,
    }}>
      {dot && <span style={{ width:6, height:6, borderRadius:'50%', background:'currentColor', opacity:.7 }} />}
      {children}
    </span>
  );
};

/* ════════ INPUT ════════ */
export const Input = React.forwardRef(({ label, error, hint, icon, style, ...p }, ref) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
    {label && <label style={{ fontSize:'0.6875rem', fontWeight:600, color:'var(--gray-dk)', textTransform:'uppercase', letterSpacing:'.6px' }}>{label}</label>}
    <div style={{ position:'relative' }}>
      {icon && <span style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', fontSize:'1rem', pointerEvents:'none' }}>{icon}</span>}
      <input ref={ref} style={{
        width:'100%', padding:'11px 14px', paddingLeft:icon?40:14,
        border:`1.5px solid ${error?'var(--danger)':'var(--border)'}`,
        borderRadius:'var(--radius-sm)', fontSize:'0.875rem',
        color:'var(--gray-dk)', background:'var(--off-white)',
        transition:'var(--transition)', outline:'none',
        ...style
      }}
      onFocus={e=>{e.target.style.borderColor='var(--light)';e.target.style.background='var(--white)'}}
      onBlur={e=>{e.target.style.borderColor=error?'var(--danger)':'var(--border)';e.target.style.background='var(--off-white)'}}
      {...p} />
    </div>
    {error && <span style={{ fontSize:'0.75rem', color:'var(--danger)' }}>{error}</span>}
    {hint && !error && <span style={{ fontSize:'0.75rem', color:'var(--gray-lt)' }}>{hint}</span>}
  </div>
));

/* ════════ SELECT ════════ */
export const Select = React.forwardRef(({ label, error, children, style, ...p }, ref) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
    {label && <label style={{ fontSize:'0.6875rem', fontWeight:600, color:'var(--gray-dk)', textTransform:'uppercase', letterSpacing:'.6px' }}>{label}</label>}
    <select ref={ref} style={{
      width:'100%', padding:'11px 34px 11px 14px',
      border:`1.5px solid ${error?'var(--danger)':'var(--border)'}`,
      borderRadius:'var(--radius-sm)', fontSize:'0.875rem',
      color:'var(--gray-dk)', background:`var(--off-white) url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%236B7A65' fill='none' stroke-width='1.5'/%3E%3C/svg%3E") no-repeat right 12px center`,
      appearance:'none', outline:'none', ...style
    }} {...p}>
      {children}
    </select>
    {error && <span style={{ fontSize:'0.75rem', color:'var(--danger)' }}>{error}</span>}
  </div>
));

/* ════════ TEXTAREA ════════ */
export const Textarea = React.forwardRef(({ label, error, rows=4, ...p }, ref) => (
  <div style={{ display:'flex', flexDirection:'column', gap:5 }}>
    {label && <label style={{ fontSize:'0.6875rem', fontWeight:600, color:'var(--gray-dk)', textTransform:'uppercase', letterSpacing:'.6px' }}>{label}</label>}
    <textarea ref={ref} rows={rows} style={{
      width:'100%', padding:'11px 14px',
      border:`1.5px solid ${error?'var(--danger)':'var(--border)'}`,
      borderRadius:'var(--radius-sm)', fontSize:'0.875rem',
      color:'var(--gray-dk)', background:'var(--off-white)',
      resize:'vertical', outline:'none',
    }} {...p} />
    {error && <span style={{ fontSize:'0.75rem', color:'var(--danger)' }}>{error}</span>}
  </div>
));

/* ════════ SPINNER ════════ */
export const Spinner = ({ size='md', color='forest' }) => (
  <div style={{
    width:  size==='sm'?16:size==='lg'?40:24,
    height: size==='sm'?16:size==='lg'?40:24,
    borderRadius:'50%',
    border: `${size==='lg'?3:2}px solid transparent`,
    borderTopColor: color==='white'?'#fff':'var(--forest)',
    borderRightColor: color==='white'?'#fff':'var(--forest)',
    animation:'spin .7s linear infinite',
    flexShrink: 0,
  }}>
    <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
  </div>
);

/* ════════ STAT CARD ════════ */
export const StatCard = ({ icon, value, label, change, changeUp, accentColor='var(--light)', loading }) => (
  <motion.div
    initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} transition={{ duration:.3 }}
    style={{
      background:'var(--white)', borderRadius:'var(--radius)', padding:18,
      border:'1px solid var(--border)', boxShadow:'var(--shadow)',
      borderTop:`3px solid ${accentColor}`,
    }}
  >
    <div style={{ fontSize:'1.625rem', marginBottom:8 }}>{icon}</div>
    {loading
      ? <div style={{ height:32, width:80, background:'var(--border)', borderRadius:6, animation:'shimmer 1.5s infinite' }} />
      : <div style={{ fontFamily:'var(--ff-head)', fontSize:'1.625rem', color:'var(--forest)', lineHeight:1 }}>{value}</div>
    }
    <div style={{ fontSize:'0.75rem', color:'var(--gray)', marginTop:4 }}>{label}</div>
    {change && (
      <div style={{ fontSize:'0.75rem', marginTop:5, fontWeight:600, color: changeUp?'var(--success)':'var(--terra)' }}>{change}</div>
    )}
    <style>{`@keyframes shimmer{0%{opacity:.4}50%{opacity:1}100%{opacity:.4}}`}</style>
  </motion.div>
);

/* ════════ PROGRESS BAR ════════ */
export const ProgressBar = ({ value, max=100, color='var(--light)', height=8, label }) => {
  const pct = Math.min(100, Math.round((value/max)*100));
  return (
    <div>
      {label && (
        <div style={{ display:'flex', justifyContent:'space-between', fontSize:'0.75rem', color:'var(--gray)', marginBottom:4 }}>
          <span>{label}</span><span>{pct}%</span>
        </div>
      )}
      <div style={{ background:'var(--border)', borderRadius:4, overflow:'hidden', height }}>
        <motion.div
          initial={{ width:0 }} animate={{ width:`${pct}%` }} transition={{ duration:.6, ease:'easeOut' }}
          style={{ height:'100%', background:color, borderRadius:4 }}
        />
      </div>
    </div>
  );
};

/* ════════ TOGGLE ════════ */
export const Toggle = ({ checked, onChange }) => (
  <button
    role="switch" aria-checked={checked} onClick={()=>onChange(!checked)}
    style={{
      width:44, height:24, borderRadius:12, border:'none', cursor:'pointer',
      background: checked?'var(--light)':'var(--border)',
      position:'relative', transition:'background .2s', flexShrink:0,
    }}
  >
    <span style={{
      position:'absolute', top:3, left:checked?23:3, width:18, height:18,
      borderRadius:'50%', background:'#fff', transition:'left .2s',
    }} />
  </button>
);

/* ════════ ALERT BANNER ════════ */
const alertStyles = {
  danger:  { bg:'#fef2f2', border:'#fca5a5' },
  warning: { bg:'#fffbeb', border:'#fde68a' },
  success: { bg:'#f0fdf4', border:'#86efac' },
  info:    { bg:'#eff6ff', border:'#bfdbfe' },
  irrig:   { bg:'#e8f8f5', border:'#9be8d8' },
};
export const AlertBanner = ({ type='info', icon, title, description, time, actions }) => {
  const s = alertStyles[type] || alertStyles.info;
  return (
    <div style={{ background:s.bg, border:`1px solid ${s.border}`, borderRadius:10, padding:'13px 16px', display:'flex', alignItems:'flex-start', gap:12, marginBottom:10 }}>
      {icon && <div style={{ fontSize:'1.25rem', flexShrink:0, marginTop:1 }}>{icon}</div>}
      <div style={{ flex:1 }}>
        <div style={{ fontSize:'0.8125rem', fontWeight:700, color:'var(--gray-dk)' }}>{title}</div>
        {description && <div style={{ fontSize:'0.75rem', color:'var(--gray)', marginTop:3 }}>{description}</div>}
        {time && <div style={{ fontSize:'0.6875rem', color:'var(--gray-lt)', marginTop:4, fontFamily:'var(--ff-mono)' }}>{time}</div>}
        {actions && <div style={{ display:'flex', gap:8, marginTop:10 }}>{actions}</div>}
      </div>
    </div>
  );
};

/* ════════ EMPTY STATE ════════ */
export const EmptyState = ({ icon, title, description, action }) => (
  <div style={{ textAlign:'center', padding:'48px 24px', color:'var(--gray-lt)' }}>
    {icon && <div style={{ fontSize:'3rem', marginBottom:16 }}>{icon}</div>}
    <h3 style={{ fontSize:'1rem', color:'var(--gray)', marginBottom:8, fontFamily:'var(--ff-body)' }}>{title}</h3>
    {description && <p style={{ fontSize:'0.875rem', marginBottom:20 }}>{description}</p>}
    {action}
  </div>
);

/* ════════ TABLE ════════ */
export const Table = ({ headers, rows, emptyText='Aucune donnée' }) => (
  <div style={{ overflowX:'auto' }}>
    <table style={{ width:'100%', borderCollapse:'collapse', fontSize:'0.8125rem' }}>
      <thead>
        <tr>
          {headers.map((h,i) => (
            <th key={i} style={{ padding:'10px 14px', textAlign:'left', fontSize:'0.6875rem', fontWeight:700, color:'var(--gray)', textTransform:'uppercase', letterSpacing:'.5px', borderBottom:'2px solid var(--border)', background:'var(--off-white)', whiteSpace:'nowrap' }}>
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.length === 0 ? (
          <tr><td colSpan={headers.length} style={{ textAlign:'center', padding:32, color:'var(--gray-lt)' }}>{emptyText}</td></tr>
        ) : rows.map((row, i) => (
          <tr key={i} style={{ borderBottom:'1px solid var(--border)' }}
            onMouseEnter={e=>{e.currentTarget.style.background='var(--off-white)'}}
            onMouseLeave={e=>{e.currentTarget.style.background='transparent'}}>
            {row.map((cell, j) => (
              <td key={j} style={{ padding:'11px 14px', color:'var(--gray-dk)', verticalAlign:'middle' }}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

/* ════════ TABS ════════ */
export const Tabs = ({ tabs, active, onChange }) => (
  <div style={{ display:'flex', gap:0, borderBottom:'2px solid var(--border)', marginBottom:20 }}>
    {tabs.map(tab => (
      <button key={tab.key} onClick={()=>onChange(tab.key)}
        style={{
          padding:'10px 18px', fontSize:'0.8125rem', fontWeight:600,
          color: active===tab.key?'var(--forest)':'var(--gray)',
          border:'none', borderBottom:`2px solid ${active===tab.key?'var(--forest)':'transparent'}`,
          marginBottom:-2, background:'none', cursor:'pointer',
          fontFamily:'var(--ff-body)', transition:'var(--transition)',
        }}>
        {tab.label}
        {tab.count !== undefined && (
          <span style={{ marginLeft:6, background:'var(--terra)', color:'#fff', fontSize:10, padding:'1px 6px', borderRadius:10, fontWeight:700 }}>
            {tab.count}
          </span>
        )}
      </button>
    ))}
  </div>
);
