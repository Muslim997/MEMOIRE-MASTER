import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import AppLayout from '../layout/AppLayout';
import { Card, CardHeader, CardBody, Button, Input, Select, Textarea } from '../ui';
import toast from 'react-hot-toast';

/* ══════════════ AJOUTER/ÉDITER PARCELLE ══════════════ */
export function ParcelleFormPage() {
  const navigate = useNavigate();
  const { parcelleId } = useParams();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const isEditing = !!parcelleId;

  const onSubmit = async (data) => {
    try {
      toast.success(isEditing ? 'Parcelle mise à jour !' : 'Parcelle enregistrée !');
      navigate('/parcelles');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <AppLayout title={isEditing ? '✏️ Modifier une parcelle' : '➕ Ajouter une parcelle'} 
      subtitle="Enregistrez vos parcelles agricoles">
      <Card>
        <CardHeader title={isEditing ? 'Édition parcelle' : 'Nouvelle parcelle'} />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input label="Nom de la parcelle" placeholder="Ex: Keur Mbaye" {...register('nom', { required: 'Requis' })} error={errors.nom?.message} style={{ marginBottom: 16 }} />
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Input label="Superficie (ha)" type="number" step="0.1" placeholder="1.5" {...register('superficie', { required: 'Requis' })} error={errors.superficie?.message} />
              <Select label="Région" {...register('region', { required: 'Requis' })}>
                <option value="">Sélectionner...</option>
                {['Thiès', 'Saint-Louis', 'Casamance', 'Louga', 'Diourbel'].map(r => <option key={r} value={r}>{r}</option>)}
              </Select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Select label="Type de sol" {...register('sol')}>
                <option value="">Sélectionner...</option>
                {['Argileux', 'Sablonneux', 'Limoneux', 'Mixte'].map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
              <Select label="Culture" {...register('culture')}>
                <option value="">Sélectionner...</option>
                {['Oignon', 'Tomate', 'Carotte', 'Piment'].map(c => <option key={c} value={c}>{c}</option>)}
              </Select>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
              <Select label="Source d'irrigation" {...register('source_irrig')}>
                <option value="">Sélectionner...</option>
                {['Forage', 'Puits', 'Canal', 'Réseau SAED'].map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
              <Select label="Système d'irrigation" {...register('systeme_irrig')}>
                <option value="">Sélectionner...</option>
                {['Goutte-à-goutte', 'Aspersion', 'Submersion'].map(s => <option key={s} value={s}>{s}</option>)}
              </Select>
            </div>

            <Input label="Date de semis" type="date" {...register('semis')} style={{ marginBottom: 16 }} />
            <Input label="Coordonnées GPS (optionnel)" placeholder="14.7869, -16.9605" {...register('gps')} style={{ marginBottom: 16 }} />
            <Textarea label="Observations" placeholder="Notes sur la parcelle..." {...register('observations')} style={{ marginBottom: 16 }} />

            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="submit">{isEditing ? '💾 Mettre à jour' : '➕ Ajouter'}</Button>
              <Button variant="ghost" onClick={() => navigate('/parcelles')}>Annuler</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ DÉTAILS PARCELLE ══════════════ */
export function ParcelleDetailsPage() {
  const navigate = useNavigate();
  const { parcelleId } = useParams();
  
  const MOCK_PARCELLE = {
    id: '1',
    nom: 'Keur Mbaye',
    superficie: 2.0,
    sol: 'Argileux',
    culture: 'Violet de Galmi',
    semis: '15 Jan 2025',
    recolte: '5 Mai 2025',
    cycle: 56,
    rendement: '8.5 t/ha',
    statut: 'actif',
    gps: '14.7869, -16.9605',
    region: 'Thiès',
    source_irrig: 'Forage',
    systeme_irrig: 'Goutte-à-goutte'
  };

  return (
    <AppLayout title={`📍 ${MOCK_PARCELLE.nom}`} subtitle="Détails complets de la parcelle">
      <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: 16, marginBottom: 16 }}>
        <Card>
          <CardHeader title="Informations de la parcelle" action={<Button size="sm" onClick={() => navigate(`/parcelles/${parcelleId}/edit`)}>✏️ Modifier</Button>} />
          <CardBody>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
              {[
                { label: 'Superficie', value: `${MOCK_PARCELLE.superficie} ha` },
                { label: 'Type de sol', value: MOCK_PARCELLE.sol },
                { label: 'Culture', value: MOCK_PARCELLE.culture },
                { label: 'Région', value: MOCK_PARCELLE.region },
                { label: 'Source d\'irrigation', value: MOCK_PARCELLE.source_irrig },
                { label: 'Système d\'irrigation', value: MOCK_PARCELLE.systeme_irrig },
                { label: 'Date de semis', value: MOCK_PARCELLE.semis },
                { label: 'Rendement estimé', value: MOCK_PARCELLE.rendement },
              ].map((item, i) => (
                <div key={i}>
                  <div style={{ fontSize: '0.6875rem', color: 'var(--gray)', textTransform: 'uppercase', letterSpacing: 0.5 }}>{item.label}</div>
                  <div style={{ fontSize: '0.9375rem', fontWeight: 600, color: 'var(--forest)', marginTop: 4 }}>{item.value}</div>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Actions" />
          <CardBody>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Button fullWidth onClick={() => navigate(`/parcelles/${parcelleId}/edit`)}>✏️ Modifier</Button>
              <Button fullWidth variant="ghost" onClick={() => navigate('/parcelles')}>← Retour</Button>
            </div>
          </CardBody>
        </Card>
      </div>
    </AppLayout>
  );
}

/* ══════════════ APPELER CONSEILLER ══════════════ */
export function AppelConseillierPage() {
  const navigate = useNavigate();
  const { register, handleSubmit, formState: { errors } } = useForm();
  const [calling, setCalling] = useState(false);

  const onSubmit = async (data) => {
    try {
      setCalling(true);
      await new Promise(r => setTimeout(r, 2000));
      toast.success('Conseiller contacté ! Il vous rappellera bientôt.');
      navigate('/alertes');
    } catch (error) {
      toast.error('Erreur lors de l\'appel');
    } finally {
      setCalling(false);
    }
  };

  return (
    <AppLayout title="📞 Contacter un Conseiller" subtitle="Demandez de l'aide pour vos alertes">
      <Card>
        <CardHeader title="Formulaire de contact" />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Select label="Type d'alerte" {...register('alerte_type', { required: 'Requis' })} style={{ marginBottom: 16 }}>
              <option value="">Sélectionner...</option>
              <option value="stress_hydrique">Stress hydrique</option>
              <option value="temperature">Température élevée</option>
              <option value="maladie">Suspicion de maladie</option>
              <option value="ravageur">Ravageur détecté</option>
              <option value="autre">Autre</option>
            </Select>

            <Textarea label="Description du problème" placeholder="Décrivez le problème rencontré..." {...register('description', { required: 'Requis' })} error={errors.description?.message} style={{ marginBottom: 16 }} />

            <Input label="Numéro de téléphone" type="tel" placeholder="+221 77 123 45 67" {...register('telephone', { required: 'Requis' })} error={errors.telephone?.message} style={{ marginBottom: 16 }} />

            <Input label="Meilleur moment pour appeler" type="time" {...register('time_preference')} style={{ marginBottom: 16 }} />

            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="submit" loading={calling}>📞 Demander un appel</Button>
              <Button variant="ghost" onClick={() => navigate('/alertes')}>Annuler</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </AppLayout>
  );
}

/* ══════════════ SAUVEGARDER RECOMMANDATION ══════════════ */
export function SaveRecommendationPage() {
  const navigate = useNavigate();
  const { recoId } = useParams();
  const { register, handleSubmit, formState: { errors } } = useForm();

  const onSubmit = async (data) => {
    try {
      toast.success('Recommandation enregistrée dans vos favoris !');
      navigate('/recommandations');
    } catch (error) {
      toast.error('Erreur lors de la sauvegarde');
    }
  };

  return (
    <AppLayout title="💾 Sauvegarder une recommandation" subtitle="Conservez cette recommandation pour consultation ultérieure">
      <Card>
        <CardHeader title="Détails de sauvegarde" />
        <CardBody>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Input label="Titre personnalisé" placeholder="Ex: Irrigation urgente parcelle Keur Mbaye" {...register('titre', { required: 'Requis' })} error={errors.titre?.message} style={{ marginBottom: 16 }} />

            <Select label="Catégorie" {...register('categorie')} style={{ marginBottom: 16 }}>
              <option value="">Sélectionner...</option>
              <option value="irrigation">Irrigation</option>
              <option value="fertilisation">Fertilisation</option>
              <option value="phytosanitaire">Phytosanitaire</option>
              <option value="semis">Semis</option>
              <option value="recolte">Récolte</option>
            </Select>

            <Textarea label="Notes personnelles" placeholder="Ajoutez vos observations..." {...register('notes')} style={{ marginBottom: 16 }} />

            <div style={{ display: 'flex', gap: 8 }}>
              <Button type="submit">💾 Sauvegarder</Button>
              <Button variant="ghost" onClick={() => navigate('/recommandations')}>Annuler</Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </AppLayout>
  );
}
