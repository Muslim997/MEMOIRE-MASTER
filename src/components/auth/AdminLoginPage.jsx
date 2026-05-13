import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input } from '../ui';
import styles from './Auth.module.css';

export default function AdminLoginPage() {
  const { loginAdmin } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [otp, setOtp] = useState(['','','','','','']);
  const otpRefs = useRef([]);
  const { register, handleSubmit, formState:{ errors } } = useForm();

  const handleOtp = (i, val) => {
    if (!/^\d*$/.test(val)) return;
    const next = [...otp]; next[i] = val; setOtp(next);
    if (val && i < 5) otpRefs.current[i+1]?.focus();
  };
  const handleOtpKey = (i, e) => {
    if (e.key==='Backspace' && !otp[i] && i>0) otpRefs.current[i-1]?.focus();
  };

  const onSubmit = async (data) => {
    const code = otp.join('');
    if (code.length < 6) return;
    setLoading(true);
    try { await loginAdmin({...data, otp:code}); navigate('/admin'); }
    catch { setOtp(['','','','','','']); }
    finally { setLoading(false); }
  };

  return (
    <div className={`${styles.authBg} ${styles.admin}`}>
      <div className={styles.decoRing} style={{ width:480, height:480, top:-100, right:-100, borderColor:'rgba(184,90,42,.15)' }} />
      <div className={styles.decoRing} style={{ width:300, height:300, bottom:-70, left:-70, borderColor:'rgba(200,164,53,.08)' }} />

      {/* Panneau gauche */}
      <motion.div className={styles.leftPanel} initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:.5 }}>
        <div className={styles.leftBrand} style={{ color:'rgba(184,90,42,.7)' }}>Administration</div>
      </motion.div>

      {/* Carte connexion admin */}
      <motion.div className={`${styles.card} ${styles.admin}`} initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ duration:.45 }}>
        <div className={`${styles.cardTop} ${styles.admin}`}>
          <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:10 }}>
            <div className={styles.adminIcon}>⚙️</div>
            <div>
              <div className={`${styles.cardLogo} ${styles.admin}`}>Admin Login</div>
            </div>
          </div>
        </div>
        <div className={styles.cardBody}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ marginBottom:14 }}>
              <Input label="Identifiant administrateur" type="email"
                placeholder="admin@agri-intel.sn" icon="👤"
                error={errors.email?.message}
                {...register('email',{required:'Champ obligatoire'})} />
            </div>
            <div style={{ marginBottom:16 }}>
              <Input label="Mot de passe" type="password"
                placeholder="••••••••••••" icon="🔑"
                error={errors.password?.message}
                {...register('password',{required:'Champ obligatoire'})} />
            </div>
            <div style={{ marginBottom:20 }}>
              <label className={styles.otpLabel}>OTP (6 chiffres)</label>
              <div className={styles.otpRow}>
                {otp.map((d,i)=>(
                  <input key={i} ref={el=>otpRefs.current[i]=el}
                    className={styles.otpInput}
                    type="text" maxLength={1} value={d}
                    onChange={e=>handleOtp(i,e.target.value)}
                    onKeyDown={e=>handleOtpKey(i,e)}
                    placeholder="·" />
                ))}
              </div>
            </div>
            <Button type="submit" fullWidth loading={loading} size="lg"
              style={{ background:'linear-gradient(135deg,var(--terra),#8B3A18)' }}>
              Se connecter
            </Button>
          </form>
          <div className={styles.adminLink} style={{ marginTop:14 }}>
            <Link to="/login">← Retour connexion producteur</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
