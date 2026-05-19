import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { ChevronLeft, Save } from 'lucide-react';
import api from '../../services/api';

const EditOffre = () => {
  const { id } = useParams();
  const { register, handleSubmit, reset, formState: { errors } } = useForm();
  const [isLoading, setIsLoading] = useState(false);
  const [isFetching, setIsFetching] = useState(true);
  const [apiError, setApiError] = useState('');
  const navigate = useNavigate();

  const { data: departements = [] } = useQuery({
    queryKey: ['departements'],
    queryFn: async () => {
      const res = await api.get('etablissements/departements/');
      return res.data.results ?? res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  useEffect(() => {
    const fetchOffer = async () => {
      const result = await api.safeRequest(api.get(`offres/${id}/`));
      if (result.ok) {
        const data = result.value.data;
        reset({ ...data, departement_id: data.departement ?? '' });
      } else {
        setApiError('Failed to load offer details.');
      }
      setIsFetching(false);
    };
    fetchOffer();
  }, [id, reset]);

  const onSubmit = async (data) => {
    setIsLoading(true);
    setApiError('');
    
    // Clean data for patch
    const updateData = { ...data };
    delete updateData.id;
    delete updateData.id_offre;
    delete updateData.entreprise;
    delete updateData.publie_le;
    delete updateData.duree_semaines;
    delete updateData.departement;
    if (updateData.departement_id) updateData.departement_id = Number(updateData.departement_id);

    const result = await api.safeRequest(api.patch(`offres/${id}/`, updateData));
    
    if (result.ok) {
      navigate('/espace/entreprise/offres');
    } else {
      setApiError(result.error.message || 'Failed to update offer.');
    }
    
    setIsLoading(false);
  };

  if (isFetching) return <div style={{ padding: '5rem', textAlign: 'center' }}>Loading offer data...</div>;

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <button 
          onClick={() => navigate('/espace/entreprise/offres')}
          className="secondary"
          style={{ padding: '0.5rem 1rem', marginBottom: '1.5rem' }}
        >
          <ChevronLeft size={18} />
          Back to list
        </button>
        <h1 style={{ marginBottom: '0.5rem' }}>Edit Offer</h1>
        <p style={{ color: 'var(--text-muted)' }}>Update the details of your internship opportunity.</p>
      </div>

      {apiError && (
        <div style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', color: 'var(--error)', padding: '1rem', borderRadius: 'var(--radius-md)', marginBottom: '1.5rem' }}>
          {apiError}
        </div>
      )}

      <div className="card">
        <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'grid', gridTemplateColumns: 'minmax(200px, 1fr) minmax(200px, 1fr)', gap: '1.5rem' }}>
          <div style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="titre">Offer Title</label>
            <input id="titre" {...register('titre', { required: 'Required' })} />
            {errors.titre && <span style={{color: 'var(--error)', fontSize: '0.8rem'}}>{errors.titre.message}</span>}
          </div>
          
          <div style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="description">Mission Description</label>
            <textarea id="description" rows="5" {...register('description', { required: 'Required', minLength: 100 })}></textarea>
            {errors.description && <span style={{color: 'var(--error)', fontSize: '0.8rem'}}>Minimum 100 characters required.</span>}
          </div>
          
          <div style={{ gridColumn: '1 / -1' }}>
            <label htmlFor="exigences">Requirements (Skills)</label>
            <textarea id="exigences" rows="3" {...register('exigences')}></textarea>
          </div>

          <div>
            <label htmlFor="date_debut">Start Date</label>
            <input id="date_debut" type="date" {...register('date_debut', { required: 'Required' })} />
            {errors.date_debut && <span style={{color: 'var(--error)', fontSize: '0.8rem'}}>{errors.date_debut.message}</span>}
          </div>

          <div>
            <label htmlFor="date_fin">End Date</label>
            <input id="date_fin" type="date" {...register('date_fin', { required: 'Required' })} />
            {errors.date_fin && <span style={{color: 'var(--error)', fontSize: '0.8rem'}}>{errors.date_fin.message}</span>}
          </div>

          <div>
            <label htmlFor="localisation">Localization</label>
            <input id="localisation" {...register('localisation', { required: 'Required' })} />
          </div>

          <div>
            <label htmlFor="departement_id">Département <span style={{ color: 'var(--error)' }}>*</span></label>
            <select id="departement_id" {...register('departement_id', { required: 'Champ requis' })}>
              <option value="">Sélectionner un département</option>
              {departements.map(d => (
                <option key={d.id} value={d.id}>{d.nom}</option>
              ))}
            </select>
            {errors.departement_id && <span style={{ color: 'var(--error)', fontSize: '0.8rem' }}>{errors.departement_id.message}</span>}
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <input id="teletravail" type="checkbox" {...register('teletravail')} style={{ width: 'auto' }} />
            <label htmlFor="teletravail" style={{ margin: 0 }}>Remote Work (Télétravail)</label>
          </div>

          <div>
            <label htmlFor="gratification">Monthly Gratification (MRU)</label>
            <input id="gratification" type="number" step="0.01" {...register('gratification')} />
          </div>
          
          <div>
            <label htmlFor="places_disponibles">Available Positions</label>
            <input id="places_disponibles" type="number" {...register('places_disponibles', { required: 'Required' })} />
          </div>

          <div>
            <label htmlFor="statut">Offer Status</label>
            <select id="statut" {...register('statut')}>
              <option value="Active">Active</option>
              <option value="Fermée">Fermée</option>
              <option value="Archivée">Archivée</option>
            </select>
          </div>

          <div style={{ gridColumn: '1 / -1', marginTop: '1rem', display: 'flex', gap: '1rem' }}>
            <button type="submit" className="primary" disabled={isLoading}>
              <Save size={18} />
              {isLoading ? 'Saving Changes...' : 'Save Changes'}
            </button>
            <button type="button" className="secondary" onClick={() => navigate('/espace/entreprise/offres')}>Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditOffre;
