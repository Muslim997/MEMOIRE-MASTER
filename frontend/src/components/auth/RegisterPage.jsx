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
    console.log("ON SUBMIT");
    console.log(data);

    setLoading(true);

    try {
       await authRegister({
    prenom: data.prenom,
    nom: data.nom,
    telephone: data.telephone,
    region: data.region,
    email: data.email,
    motDePasse: data.motDePasse,
    role: "PRODUCTEUR"
});

        navigate("/login");
    } catch (e) {
        console.log(e);
    } finally {
        setLoading(false);
    }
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

            <div className={styles.formRow}>
            <Input
              label="Prénom"
              placeholder="Bassirou"
              error={errors.prenom?.message}
              {...register("prenom", {
                required: "Prénom obligatoire"
              })}
            />

            <Input
              label="Nom"
              placeholder="Faye"
              error={errors.nom?.message}
              {...register("nom", {
                required: "Nom obligatoire"
              })}
            />
          </div>

          <div style={{ marginBottom: 15 }}>
            <Input
              label="Téléphone"
              placeholder="+221 77 xxx xx xx"
              error={errors.telephone?.message}
              {...register("telephone", {
                required: "Téléphone obligatoire"
              })}
            />
          </div>

          <div style={{ marginBottom: 15 }}>
            <Select
              label="Région"
              {...register("region", {
                required: "Région obligatoire"
              })}
            >
              <option value="">Sélectionner...</option>
              <option>Dakar</option>
              <option>Thiès</option>
              <option>Diourbel</option>
              <option>Kaolack</option>
              <option>Saint-Louis</option>
              <option>Ziguinchor</option>
              <option>Fatick</option>
              <option>Kolda</option>
              <option>Louga</option>
              <option>Matam</option>
              <option>Kaffrine</option>
              <option>Kédougou</option>
              <option>Sédhiou</option>
              <option>Tambacounda</option>
            </Select>
          </div>

          <div style={{ marginBottom: 15 }}>
            <Input
              label="Email"
              type="email"
              placeholder="bass@gmail.com"
              error={errors.email?.message}
              {...register("email", {
                required: "Email obligatoire"
              })}
            />
          </div>

          <div style={{ marginBottom: 20 }}>
            <Input
              label="Mot de passe"
              type="password"
              placeholder="********"
              error={errors.motDePasse?.message}
              {...register("motDePasse", {
                required: "Mot de passe obligatoire",
                minLength: {
                  value: 6,
                  message: "Minimum 6 caractères"
                }
              })}
            />
          </div>

  <Button
    type="submit"
    fullWidth
    loading={loading}
    size="lg"
  >
    Créer mon compte
  </Button>

</form>
          <p className={styles.authLink} style={{ marginTop:14 }}>
            <Link to="/login">Se connecter</Link>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
