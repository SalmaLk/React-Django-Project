import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import {
  Search,
  MapPin,
  Building,
  Clock,
  ChevronRight,
  Heart,
  Briefcase,
  SlidersHorizontal,
  GraduationCap,
  AlertCircle
} from 'lucide-react';
import api from '../services/api';

const EMPTY_FILTERS = {
  teletravail: '',
  localisation: '',
  entreprise__nom: '',
  duree_semaines: '',
  departement: '',
  ordering: '-publie_le'
};

const Offers = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [appliedFilters, setAppliedFilters] = useState(EMPTY_FILTERS);

  const queryClient = useQueryClient();

  const { data: departements = [] } = useQuery({
    queryKey: ['departements'],
    queryFn: async () => {
      const res = await api.get('etablissements/departements/');
      return res.data.results ?? res.data;
    },
    staleTime: 5 * 60 * 1000,
  });

  const { data: offres = [], isLoading, isError, error } = useQuery({
    queryKey: ['offres', searchTerm, appliedFilters],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchTerm) params.append('search', searchTerm);
      if (appliedFilters.teletravail) params.append('teletravail', appliedFilters.teletravail);
      if (appliedFilters.localisation) params.append('localisation', appliedFilters.localisation);
      if (appliedFilters.entreprise__nom) params.append('entreprise__nom', appliedFilters.entreprise__nom);
      if (appliedFilters.duree_semaines) params.append('duree_semaines', appliedFilters.duree_semaines);
      if (appliedFilters.departement) params.append('departement', appliedFilters.departement);
      if (appliedFilters.ordering) params.append('ordering', appliedFilters.ordering);

      const response = await api.get(`offres/?${params.toString()}`);
      return response.data.results ?? response.data;
    }
  });

  const toggleFavori = useMutation({
    mutationFn: (id) => api.post(`offres/${id}/favori/`),
    onSuccess: () => {
      queryClient.invalidateQueries(['offres']);
    }
  });

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setDraftFilters(prev => ({ ...prev, [name]: value }));
  };

  const activeFilterCount = Object.entries(appliedFilters)
    .filter(([k, v]) => k !== 'ordering' && v).length;

  return (
    <div style={{ padding: '1rem 2rem' }}>
      <div style={{ marginBottom: '4rem' }}>
        <h1 style={{ fontSize: '3rem', fontWeight: '800', color: '#101828', marginBottom: '1.5rem', letterSpacing: '-0.02em' }}>
          Découvrez votre futur <span style={{ color: '#7f56d9' }}>Stage</span>
        </h1>
        <p style={{ color: '#667085', fontSize: '1.25rem', maxWidth: '800px', lineHeight: '1.5' }}>
          Explorez des opportunités passionnantes dans les meilleures entreprises et propulsez votre carrière.
        </p>
      </div>

      {/* Search & Filters Container */}
      <div className="glass-panel" style={{ padding: '1.5rem', marginBottom: '4rem', border: '1px solid rgba(0,0,0,0.06)', backgroundColor: '#ffffff', borderRadius: '24px', boxShadow: '0 10px 30px -10px rgba(0,0,0,0.05)' }}>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={20} style={{ position: 'absolute', left: '1.5rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b' }} />
            <input 
              type="text" 
              placeholder="Rechercher par titre, entreprise, mots-clés..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%', padding: '1rem 1.5rem 1rem 3.75rem', borderRadius: '18px', border: '1px solid #e2e8f0', backgroundColor: '#f8fafc', fontSize: '1.05rem', fontWeight: '500', transition: 'all 0.3s ease', color: '#1e293b' }}
              onFocus={(e) => {
                e.target.style.borderColor = '#7f56d9';
                e.target.style.backgroundColor = '#ffffff';
                e.target.style.boxShadow = '0 0 0 4px rgba(127, 86, 217, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = '#e2e8f0';
                e.target.style.backgroundColor = '#f8fafc';
                e.target.style.boxShadow = 'none';
              }}
            />
          </div>
          
          <button 
            onClick={() => setShowFilters(!showFilters)}
            style={{ 
              display: 'flex', 
              alignItems: 'center', 
              gap: '0.75rem', 
              padding: '1rem 1.75rem', 
              borderRadius: '18px', 
              backgroundColor: showFilters ? '#7f56d9' : '#ffffff', 
              color: showFilters ? '#ffffff' : '#475467', 
              border: `1px solid ${showFilters ? '#7f56d9' : '#e2e8f0'}`, 
              fontWeight: '700', 
              cursor: 'pointer', 
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              boxShadow: showFilters ? '0 10px 15px -3px rgba(127, 86, 217, 0.3)' : '0 2px 4px rgba(0,0,0,0.02)'
            }}
          >
            <SlidersHorizontal size={20} />
            <span>Filtres</span>
            {activeFilterCount > 0 && (
              <span style={{
                width: '20px',
                height: '20px',
                borderRadius: '50%',
                backgroundColor: showFilters ? '#ffffff' : '#7f56d9',
                color: showFilters ? '#7f56d9' : '#ffffff',
                fontSize: '0.7rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: '0.25rem'
              }}>
                {activeFilterCount}
              </span>
            )}
          </button>
        </div>

        {/* Expandable Advanced Filters */}
        <div style={{ 
          maxHeight: showFilters ? '500px' : '0', 
          opacity: showFilters ? 1 : 0, 
          overflow: 'hidden', 
          transition: 'all 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
          marginTop: showFilters ? '1.5rem' : '0',
          paddingTop: showFilters ? '1.5rem' : '0',
          borderTop: showFilters ? '1px solid #f1f5f9' : 'none'
        }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '1.25rem' }}>
            <div style={{ position: 'relative' }}>
              <MapPin size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                name="localisation"
                placeholder="Ville / Lieu" 
                value={draftFilters.localisation}
                onChange={handleFilterChange}
                style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 2.75rem', borderRadius: '14px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', fontWeight: '600', color: '#475467', fontSize: '0.95rem' }}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <Building size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input 
                type="text" 
                name="entreprise__nom"
                placeholder="Entreprise" 
                value={draftFilters.entreprise__nom}
                onChange={handleFilterChange}
                style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 2.75rem', borderRadius: '14px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', fontWeight: '600', color: '#475467', fontSize: '0.95rem' }}
              />
            </div>

            <div style={{ position: 'relative' }}>
              <GraduationCap size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1 }} />
              <select
                name="departement"
                value={draftFilters.departement}
                onChange={handleFilterChange}
                style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 2.75rem', borderRadius: '14px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', fontWeight: '600', color: '#475467', fontSize: '0.95rem', appearance: 'none', cursor: 'pointer' }}
              >
                <option value="">Tous les départements</option>
                {departements.map(d => (
                  <option key={d.id} value={d.id}>{d.nom}</option>
                ))}
              </select>
            </div>

            <div style={{ position: 'relative' }}>
              <Clock size={16} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', zIndex: 1 }} />
              <select
                name="duree_semaines"
                value={draftFilters.duree_semaines}
                onChange={handleFilterChange}
                style={{ width: '100%', padding: '0.85rem 1rem 0.85rem 2.75rem', borderRadius: '14px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', fontWeight: '600', color: '#475467', fontSize: '0.95rem', appearance: 'none', cursor: 'pointer' }}
              >
                <option value="">Toutes durées</option>
                <option value="4">4 semaines</option>
                <option value="8">8 semaines</option>
                <option value="12">12 semaines</option>
                <option value="24">24 semaines</option>
              </select>
            </div>
          </div>
          
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem', gap: '1rem' }}>
            <button
              style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', color: '#64748b', backgroundColor: '#f1f5f9', border: 'none', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s ease', fontSize: '0.9rem' }}
              onClick={() => {
                setSearchTerm('');
                setDraftFilters(EMPTY_FILTERS);
                setAppliedFilters(EMPTY_FILTERS);
              }}
            >
              Réinitialiser
            </button>
            <button
              onClick={() => {
                setAppliedFilters(draftFilters);
                setShowFilters(false);
              }}
              style={{ padding: '0.75rem 1.5rem', borderRadius: '12px', color: '#ffffff', backgroundColor: '#0f172a', border: 'none', fontWeight: '700', cursor: 'pointer', transition: 'all 0.2s ease', fontSize: '0.9rem' }}
            >
              Appliquer les filtres
            </button>
          </div>
        </div>
      </div>

      {isLoading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '2.5rem' }}>
          {[1, 2, 3, 4, 5, 6].map(i => (
            <div key={i} className="glass-panel" style={{ height: '380px', opacity: 0.5 }}>
               <div className="skeleton" style={{ height: '40px', width: '80%', margin: '2rem' }}></div>
               <div className="skeleton" style={{ height: '20px', width: '60%', margin: '0 2rem 1rem' }}></div>
               <div className="skeleton" style={{ height: '20px', width: '40%', margin: '0 2rem' }}></div>
            </div>
          ))}
        </div>
      )}
      
      {isError && (
        <div className="glass-panel" style={{ border: '1px solid #f04438', backgroundColor: '#fef3f2', textAlign: 'center', padding: '4rem' }}>
          <AlertCircle size={48} color="#f04438" style={{ marginBottom: '1.5rem' }} />
          <p style={{ color: '#f04438', fontWeight: '700', fontSize: '1.1rem' }}>{error?.message || 'Erreur lors de la récupération des offres.'}</p>
        </div>
      )}
 
      {!isLoading && !isError && offres.length === 0 && (
        <div className="glass-panel" style={{ textAlign: 'center', padding: '8rem 2rem', border: '2px dashed #d0d5dd' }}>
          <Briefcase size={64} style={{ color: '#667085', marginBottom: '2rem', opacity: 0.5 }} />
          <h3 style={{ fontSize: '1.75rem', fontWeight: '800', marginBottom: '0.75rem', color: '#101828' }}>Aucune offre trouvée</h3>
          <p style={{ color: '#667085', fontSize: '1.1rem' }}>Essayez d'ajuster vos filtres ou revenez plus tard.</p>
        </div>
      )}

      {offres.length > 0 && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', 
          gap: '2.5rem',
          paddingBottom: '6rem'
        }}>
          {offres.map((offre, index) => (
            <div 
              key={offre.id || offre.id_offre} 
              className="glass-panel animate-fade-in" 
              style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                padding: '2rem',
                animationDelay: `${index * 0.05}s`,
                position: 'relative',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                border: '1px solid rgba(16, 24, 40, 0.08)',
                backgroundColor: '#ffffff',
                borderRadius: '20px'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-8px)';
                e.currentTarget.style.boxShadow = '0 20px 40px rgba(0,0,0,0.08)';
                e.currentTarget.style.borderColor = 'rgba(127, 86, 217, 0.3)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 12px 40px 0 rgba(31, 38, 135, 0.08)';
                e.currentTarget.style.borderColor = 'rgba(16, 24, 40, 0.08)';
              }}
            >
              <div style={{ position: 'absolute', top: '1.5rem', right: '1.5rem' }}>
                <button 
                  onClick={() => toggleFavori.mutate(offre.id || offre.id_offre)}
                  style={{ 
                    background: 'none', 
                    border: 'none', 
                    cursor: 'pointer',
                    color: offre.is_favori ? '#e11d48' : '#94a3b8',
                    padding: '0.5rem',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                    outline: 'none'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'scale(1.2)';
                    if (!offre.is_favori) e.currentTarget.style.color = '#64748b';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'scale(1)';
                    if (!offre.is_favori) e.currentTarget.style.color = '#94a3b8';
                  }}
                >
                  <Heart 
                    size={28} 
                    fill={offre.is_favori ? 'currentColor' : 'none'} 
                    strokeWidth={offre.is_favori ? 0 : 2}
                  />
                </button>
              </div>

              <div style={{ marginBottom: '2rem', flex: 1 }}>
                <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: '800', 
                    padding: '0.4rem 0.8rem', 
                    borderRadius: '8px', 
                    backgroundColor: '#f5f3ff', 
                    color: '#6d28d9', 
                    textTransform: 'uppercase',
                    letterSpacing: '0.02em',
                    border: '1px solid #ddd6fe'
                  }}>
                    {offre.domaine}
                  </span>
                  {offre.teletravail && (
                    <span style={{ 
                      fontSize: '0.75rem', 
                      fontWeight: '800', 
                      padding: '0.4rem 0.8rem', 
                      borderRadius: '8px', 
                      backgroundColor: '#ecfdf5', 
                      color: '#059669', 
                      textTransform: 'uppercase',
                      border: '1px solid #a7f3d0'
                    }}>
                      Distanciel
                    </span>
                  )}
                  <span style={{ 
                    fontSize: '0.75rem', 
                    fontWeight: '800', 
                    padding: '0.4rem 0.8rem', 
                    borderRadius: '8px', 
                    backgroundColor: '#fffbeb', 
                    color: '#d97706', 
                    textTransform: 'uppercase',
                    border: '1px solid #fef3c7'
                  }}>
                    {offre.duree_semaines || 0} sem.
                  </span>
                </div>

                <h3 style={{ fontSize: '1.35rem', marginBottom: '1rem', color: '#101828', fontWeight: '800', lineHeight: '1.3' }}>
                  {offre.titre}
                </h3>

                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.85rem' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475467', fontSize: '0.95rem', fontWeight: '600' }}>
                    <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#f0f9ff', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Building size={14} color="#0086c9" />
                    </div>
                    <span>{offre.entreprise?.nom}</span>
                  </div>
                  {offre.localisation && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', color: '#475467', fontSize: '0.95rem', fontWeight: '500' }}>
                      <div style={{ width: '28px', height: '28px', borderRadius: '6px', backgroundColor: '#fef2f2', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <MapPin size={14} color="#d92d20" />
                      </div>
                      <span>{offre.localisation}</span>
                    </div>
                  )}
                </div>
              </div>
              
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #f2f4f7' }}>
                <div>
                   <div style={{ fontSize: '0.65rem', fontWeight: '700', color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '0.2rem' }}>Gratification</div>
                   <div style={{ fontWeight: '800', color: '#12b76a', fontSize: '1.1rem' }}>
                     {offre.gratification ? `${offre.gratification} MRU` : 'Non rémunéré'}
                   </div>
                </div>
                <Link to={`/espace/offres/${offre.id || offre.id_offre}`} style={{ textDecoration: 'none' }}>
                  <button className="primary" style={{ padding: '0.75rem 1.5rem', borderRadius: '10px', backgroundColor: '#7f56d9', color: '#ffffff', fontWeight: '700', fontSize: '0.9rem', boxShadow: '0 4px 12px rgba(127, 86, 217, 0.15)', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                    Détails
                    <ChevronRight size={18} />
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Offers;
