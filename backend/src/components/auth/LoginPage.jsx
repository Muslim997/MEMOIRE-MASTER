import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input } from '../ui';
import styles from './Auth.module.css';

export default function LoginPage() {
  const { loginProducteur } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    setLoading(true);
    try {
      const user = await loginProducteur(data);
      navigate('/dashboard');
    } catch { /* toast géré par intercepteur */ }
    finally { setLoading(false); }
  };

  return (
    <div className={styles.authBg}>
      <div className={styles.decoRing} style={{ width:500, height:500, top:-120, right:-120 }} />
      <div className={styles.decoRing} style={{ width:320, height:320, bottom:-80, left:-80, opacity:.5 }} />

      {/* Panneau gauche */}
      <motion.div className={styles.leftPanel} initial={{ opacity:0, x:-30 }} animate={{ opacity:1, x:0 }} transition={{ duration:.5 }}>
        <div className={styles.leftBrand}>Plateforme Intelligente</div>
      </motion.div>

      {/* Carte connexion */}
      <motion.div className={styles.card} initial={{ opacity:0, y:24 }} animate={{ opacity:1, y:0 }} transition={{ duration:.45 }}>
        <div className={styles.cardTop}>
          <div className={styles.cardLogo}>🌿 AGRI-INTEL IA</div>
          <span className={styles.cardLogoSub}>Plateforme Agricole Intelligente · Sénégal</span>
        </div>
        <div className={styles.cardBody}>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>
            <div style={{ marginBottom:14 }}>
              <Input label="E-mail ou téléphone" type="text"
                placeholder="exemple@email.com ou +221 77 xxx xx xx"
                error={errors.email?.message}
                {...register('email', { required:'Champ obligatoire' })} />
            </div>
            <div style={{ marginBottom:14 }}>
              <Input label="Mot de passe" type="password" placeholder="••••••••••"
                error={errors.password?.message}
                {...register('password', { required:'Champ obligatoire' })} />
            </div>
            <Button type="submit" fullWidth loading={loading} size="lg">Se connecter</Button>
          </form>
          <div className={styles.authLink} style={{ marginTop:16 }}>
            <Link to="/register">Créer un compte</Link>
          </div>
          <div className={styles.adminLink}>
            <Link to="/admin/login">Accès admin</Link>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
