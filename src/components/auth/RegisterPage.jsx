import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input, Select } from '../ui';
import styles from './Auth.module.css';

export default function RegisterPage() {
  const { register: authRegister } = useAuth();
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
    try { await authRegister({...data, otp:code}); navigate('/login'); }
    catch { /* géré par intercepteur */ }
    finally { setLoading(false); }
  };

  return (
    <div className={styles.authBg}>
      <div className={styles.decoRing} style={{ width:480, height:480, top:-100, right:-100 }} />
      <div className={styles.decoRing} style={{ width:280, height:280, bottom:-60, left:-60, opacity:.5 }} />

      <motion.div className={styles.leftPanel} initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:.5 }}>
        <div className={styles.leftBrand}>Inscription</div>
      </motion.div>

      <motion.div className={styles.card} initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ duration:.45 }}>
        <div className={styles.cardTop}>
          <div className={styles.cardLogo}>AGRI-INTEL IA</div>
        </div>
        <div className={styles.cardBody}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div className={styles.formRow} style={{ marginBottom:12 }}>
              <Input label="Prénom" placeholder="Prénom" error={errors.prenom?.message}
                {...register('prenom',{required:'Obligatoire'})} />
              <Input label="Nom" placeholder="Nom" error={errors.nom?.message}
                {...register('nom',{required:'Obligatoire'})} />
              <Input label="Téléphone" placeholder="+221 77 xxx xx xx"
                {...register('telephone')} />
              <Select label="Région" {...register('region',{required:'Obligatoire'})}>
                <option value="">Sélectionner...</option>
                {['Thiès','Saint-Louis','Casamance','Louga','Diourbel','Kaffrine','Kolda'].map(r=>(
                  <option key={r} value={r}>{r}</option>
                ))}
              </Select>
            </div>
            <div style={{ marginBottom:12 }}>
              <Input label="Adresse e-mail" type="email" placeholder="votre@email.com"
                error={errors.email?.message}
                {...register('email',{required:'Obligatoire',pattern:{value:/\S+@\S+\.\S+/,message:'E-mail invalide'}})} />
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
            <div style={{ marginBottom:16 }}>
              <Input label="Mot de passe" type="password" placeholder="Minimum 8 caractères"
                error={errors.password?.message}
                {...register('password',{required:'Obligatoire',minLength:{value:8,message:'Minimum 8 caractères'}})} />
            </div>
            <Button type="submit" fullWidth loading={loading} size="lg">Créer mon compte</Button>
          </form>
          <p className={styles.authLink} style={{ marginTop:14 }}>
            <Link to="/login">Se connecter</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
