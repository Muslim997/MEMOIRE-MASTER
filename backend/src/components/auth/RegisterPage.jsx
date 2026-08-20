import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { useAuth } from '../../contexts/AuthContext';
import { Button, Input } from '../ui';
import styles from './Auth.module.css';

export default function RegisterPage() {

    const { register: authRegister } = useAuth();
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);

    const {
        register,
        handleSubmit,
        formState: { errors }
    } = useForm();

    const onSubmit = async (data) => {

        console.log("DONNEES ENVOYEES :", data);

        setLoading(true);

        try {

           await authRegister({

    prenom: data.prenom,
    nom: data.nom,
    email: data.email,
    telephone: data.telephone,
    region: data.region,
    motDePasse: data.motDePasse,
    role: "PRODUCTEUR"

});

            navigate("/login");

        } catch (error) {
            console.error(error);
        } finally {
            setLoading(false);
        }

    };

    return (

        <div className={styles.authBg}>

            <motion.div
                className={styles.card}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
            >

                <div className={styles.cardTop}>
                    <div className={styles.cardLogo}>
                        🌿 AGRI-INTEL IA
                    </div>
                </div>

                <div className={styles.cardBody}>

                    <form onSubmit={handleSubmit(onSubmit)}>

                        <Input
                            label="Nom complet"
                            placeholder="Ex : Ngor Sene"
                            error={errors.nom?.message}
                            {...register("nom", {
                                required: "Nom obligatoire"
                            })}
                        />

                        <Input
                            label="Adresse email"
                            type="email"
                            placeholder="exemple@gmail.com"
                            error={errors.email?.message}
                            {...register("email", {
                                required: "Email obligatoire"
                            })}
                        />

                        <Input
                            label="Mot de passe"
                            type="password"
                            placeholder="********"
                            error={errors.motDePasse?.message}
                            {...register("motDePasse", {
                                required: "Mot de passe obligatoire",
                                minLength: {
                                    value: 8,
                                    message: "Minimum 8 caractères"
                                }
                            })}
                        />

                        <Button
                            type="submit"
                            fullWidth
                            loading={loading}
                            size="lg"
                        >
                            Créer mon compte
                        </Button>

                    </form>

                    <p
                        className={styles.authLink}
                        style={{ marginTop: 20 }}
                    >
                        <Link to="/login">
                            Se connecter
                        </Link>
                    </p>

                </div>

            </motion.div>

        </div>

    );

}