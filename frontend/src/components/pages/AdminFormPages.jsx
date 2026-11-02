import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import AppLayout from '../layout/AppLayout';
import { Card, CardHeader, CardBody, Button, Input, Select, Textarea } from '../ui';
import toast from 'react-hot-toast';
import { useCreateUser, useUpdateUser, useAdminUser } from '../../hooks/useData';

const REGIONS = ['Thiès','Saint-Louis','Casamance','Diourbel','Louga','Dakar','Fatick','Kaolack','Kolda','Matam','Kaffrine','Kédougou','Sédhiou','Tambacounda'];

/* ══════════════ AJOUTER/ÉDITER UTILISATEUR ══════════════ */
export function AdminAddUserPage() {
  const navigate = useNavigate();
  const { userId } = useParams();
  const isEditing = !!userId;

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const { data: existingUser } = useAdminUser(userId);

  const { register, handleSubmit, reset, formState: { errors } } = useForm({
    defaultValues: { role: 'PRODUCTEUR' }
  });

  // Pré-remplir le formulaire en mode édition
  useEffect(() => {
    if (isEditing && existingUser) {
      reset({
        prenom:    existingUser.prenom    || '',
        nom:       existingUser.nom       || '',
        email:     existingUser.email     || '',
        telephone: existingUser.telephone || '',
        region:    existingUser.region    || '',
        role:      existingUser.role      || 'PRODUCTEUR',
      });
    }
  }, [existingUser, isEditing, reset]);

  const onSubmit = async (data) => {
    const payload = {
      prenom:    data.prenom,
      nom:       data.nom,
      email:     data.email,
      telephone: data.telephone,
      region:    data.region,
      role:      data.role?.toUpperCase(),
      ...(!isEditing && { motDePasse: data.motDePasse }),
    };
    try {
      if (isEditing) {
        await updateMutation.mutateAsync({ id: userId, d: payload });
      } else {
        await createMutation.mutateAsync(payload);
      }
      navigate('/admin/users');
    } catch { /* géré par le hook */ }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <AppLayout isAdmin
      title={isEditing ? '✏️ Éditer un utilisateur' : '➕ Ajouter un utilisateur'}
      subtitle={isEditing ? 'Modifier les informations du compte' : 'Créer un nouveau compte utilisateur'}>
      <Card style={{ maxWidth: 700 }}>
        <CardHeader title={isEditing ? 'Édition utilisateur' : 'Nouveau utilisateur'} />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)} noValidate>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
              <Input label="Prénom" placeholder="Ex: Mamadou"
                {...register('prenom', { required: 'Prénom obligatoire' })}
                error={errors.prenom?.message} />
              <Input label="Nom" placeholder="Ex: Diallo"
                {...register('nom', { required: 'Nom obligatoire' })}
                error={errors.nom?.message} />
            </div>

            <div style={{ marginBottom:16 }}>
              <Input label="Email" type="email" placeholder="user@agri-intel.sn"
                {...register('email', {
                  required: 'Email obligatoire',
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Email invalide' }
                })}
                error={errors.email?.message} />
            </div>

            <div style={{ marginBottom:16 }}>
              <Input label="Téléphone" type="tel" placeholder="+221 77 123 45 67"
                {...register('telephone', { required: 'Téléphone obligatoire' })}
                error={errors.telephone?.message} />
            </div>

            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16, marginBottom:16 }}>
              <Select label="Rôle" {...register('role', { required: 'Rôle obligatoire' })} error={errors.role?.message}>
                <option value="">Sélectionner un rôle</option>
                <option value="PRODUCTEUR">Producteur</option>
                <option value="ADMIN">Administrateur</option>
              </Select>
              <Select label="Région" {...register('region', { required: 'Région obligatoire' })} error={errors.region?.message}>
                <option value="">Sélectionner une région</option>
                {REGIONS.map(r => <option key={r} value={r}>{r}</option>)}
              </Select>
            </div>

            {!isEditing && (
              <div style={{ marginBottom:16 }}>
                <Input label="Mot de passe" type="password" placeholder="Minimum 6 caractères"
                  {...register('motDePasse', {
                    required: 'Mot de passe obligatoire',
                    minLength: { value: 6, message: 'Minimum 6 caractères' }
                  })}
                  error={errors.motDePasse?.message} />
              </div>
            )}

            <div style={{ display:'flex', gap:8, marginTop:8 }}>
              <Button type="submit" loading={isPending}>
                {isEditing ? '💾 Mettre à jour' : '➕ Créer l\'utilisateur'}
              </Button>
              <Button variant="ghost" type="button" onClick={() => navigate('/admin/users')} disabled={isPending}>
                Annuler
              </Button>
            </div>

          </form>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ AJOUTER/ÉDITER RÈGLE ══════════════ */
export function AdminAddReglePage() {
  const navigate = useNavigate();
  const { regleId } = useParams();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const isEditing = !!regleId;

  const onSubmit = async (data) => {
    try {
      toast.success(isEditing ? 'Règle mise à jour !' : 'Règle créée !');
      navigate('/admin/regles');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <AppLayout isAdmin title={isEditing ? '✏️ Éditer une règle' : '➕ Créer une règle'} 
      subtitle="Moteur de décision IF-THEN">
      <Card>
        <CardHeader title={isEditing ? 'Édition règle' : 'Nouvelle règle'} />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input label="Nom de la règle" placeholder="Ex: Alerte vent fort" {...register('nom', { required: 'Requis' })} error={errors.nom?.message} style={{ marginBottom: 16 }} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Select label="Priorité" {...register('priorite', { required: 'Requis' })}>
                <option value="">Sélectionner</option>
                <option value="haute">HAUTE</option>
                <option value="normale">NORMALE</option>
                <option value="faible">FAIBLE</option>
              </Select>
              <Select label="Culture cible" {...register('culture')}>
                <option value="">Sélectionner</option>
                <option value="oignon">Oignon</option>
                <option value="tomate">Tomate</option>
                <option value="carotte">Carotte</option>
              </Select>
            </div>

            <Input label="Condition (IF)" placeholder="Ex: vent_km_h > 35 AND stade == 'floraison'" {...register('condition', { required: 'Requis' })} error={errors.condition?.message} style={{ marginBottom: 16, fontFamily: 'monospace' }} />
            
            <Select label="Action (THEN)" {...register('action')} style={{ marginBottom: 16 }}>
              <option value="">Sélectionner une action</option>
              <option value="recommandation">Générer recommandation</option>
              <option value="alerte_haute">Envoyer alerte HAUTE</option>
              <option value="alerte_moyenne">Envoyer alerte MOYENNE</option>
              <option value="notification">Notification simple</option>
            </Select>

            <Textarea label="Description" placeholder="Décrire le but de cette règle..." {...register('description')} style={{ marginBottom: 16 }} />

            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="submit">{isEditing ? '💾 Mettre à jour' : '➕ Créer la règle'}</Button>
              <Button variant="ghost" onClick={() => navigate('/admin/regles')}>Annuler</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ GÉNÉRER RAPPORT ══════════════ */
export function AdminGenerateReportPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [generating, setGenerating] = useState(false);

  const onSubmit = async (data) => {
    try {
      setGenerating(true);
      await new Promise(r => setTimeout(r, 2000));
      toast.success('Rapport généré et téléchargé !');
      navigate('/admin/rapports');
    } catch (error) {
      toast.error('Erreur lors de la génération');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <AppLayout isAdmin title="📊 Générer un rapport" subtitle="Créer un rapport personnalisé">
      <Card>
        <CardHeader title="Paramètres du rapport" />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input label="Titre du rapport" placeholder="Ex: Rapport mensuel Thiès" {...register('titre', { required: 'Requis' })} error={errors.titre?.message} style={{ marginBottom: 16 }} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Select label="Période" {...register('periode')}>
                <option value="mois">Ce mois</option>
                <option value="trimestre">Ce trimestre</option>
                <option value="semestre">Ce semestre</option>
                <option value="annee">Cette année</option>
              </Select>
              <Select label="Format" {...register('format')}>
                <option value="pdf">PDF</option>
                <option value="csv">CSV</option>
                <option value="excel">Excel</option>
              </Select>
            </div>

            <Select label="Région" {...register('region')} style={{ marginBottom: 16 }}>
              <option value="">Toutes les régions</option>
              <option value="Thiès">Thiès</option>
              <option value="Saint-Louis">Saint-Louis</option>
              <option value="Casamance">Casamance</option>
              <option value="Diourbel">Diourbel</option>
            </Select>

            <Textarea label="Notes supplémentaires" placeholder="Ajouter des notes au rapport..." {...register('notes')} style={{ marginBottom: 16 }} />

            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="submit" loading={generating}>📥 Générer et télécharger</Button>
              <Button variant="ghost" onClick={() => navigate('/admin/rapports')}>Annuler</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </AppLayout>
  );
}
