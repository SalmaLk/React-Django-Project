import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  Star, Award, MessageSquare, ThumbsUp, ThumbsDown,
  TrendingUp, TrendingDown, Building2, ShieldCheck,
  CheckCircle2, BarChart3, Meh, CalendarDays,
} from 'lucide-react';
import api from '../services/api';
import SkeletonLoader from '../components/ui/SkeletonLoader';

const COMPETENCIES = [
  { key: 'qualite_travail', label: 'Qualité du travail',  color: '#10b981', bg: 'rgba(16,185,129,.1)'  },
  { key: 'comportement',   label: 'Comportement Pro.',   color: '#6366f1', bg: 'rgba(99,102,241,.1)'  },
  { key: 'adaptabilite',   label: 'Adaptabilité',        color: '#06b6d4', bg: 'rgba(6,182,212,.1)'   },
  { key: 'travail_equipe', label: "Travail d'équipe",    color: '#ec4899', bg: 'rgba(236,72,153,.1)'  },
];

const Stars = ({ score, max = 20, size = 15 }) => {
  const filled = Math.round((score / max) * 5);
  return (
    <div style={{ display: 'flex', gap: 3 }}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Star key={i} size={size}
          fill={i < filled ? '#f59e0b' : 'none'}
          stroke={i < filled ? '#f59e0b' : 'var(--surface-border)'}
        />
      ))}
    </div>
  );
};



const RecommendBadge = ({ value }) => {
  const map = {
    'Oui':       { Icon: ThumbsUp,   color: '#059669', bg: '#d1fae5', label: 'Recommandé'     },
    'Non':       { Icon: ThumbsDown, color: '#dc2626', bg: '#fee2e2', label: 'Non recommandé' },
    'Peut-être': { Icon: Meh,        color: '#d97706', bg: '#fef3c7', label: 'Peut-être'      },
  };
  const cfg = map[value] ?? { Icon: Meh, color: 'var(--text-muted)', bg: 'var(--surface-hover)', label: value };
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 13px', borderRadius: 99, fontSize: '0.78rem', fontWeight: 700, color: cfg.color, backgroundColor: cfg.bg }}>
      <cfg.Icon size={13}/> {cfg.label}
    </span>
  );
};

const CompetencyCard = ({ label, value, color, bg }) => {
  const pct = Math.min(100, Math.round((value / 5) * 100));
  return (
    <div className="glass-panel" style={{ padding: '1.25rem 1.5rem', borderLeft: `3px solid ${color}` }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '0.85rem' }}>
        <span style={{ fontSize: '0.88rem', fontWeight: 700, color: 'var(--text-main)' }}>{label}</span>
        <span style={{ fontSize: '1.6rem', fontWeight: 900, color, lineHeight: 1 }}>
          {value}<span style={{ fontSize: '0.72rem', fontWeight: 600, color: 'var(--text-muted)', marginLeft: 2 }}>/5</span>
        </span>
      </div>
      <div style={{ height: 5, borderRadius: 99, backgroundColor: bg, overflow: 'hidden' }}>
        <div style={{ height: '100%', borderRadius: 99, width: `${pct}%`, backgroundColor: color, transition: 'width 0.8s cubic-bezier(0.4,0,0.2,1)' }}/>
      </div>
    </div>
  );
};

const EvalContent = ({ ev }) => (
  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
    <div className="glass-panel" style={{ padding: '2.25rem 2.5rem', display: 'grid', gridTemplateColumns: 'auto 1px 1fr', gap: '2.5rem', alignItems: 'center', position: 'relative', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: -60, right: -40, width: 200, height: 200, borderRadius: '50%', background: 'var(--primary)', opacity: 0.05, filter: 'blur(60px)', pointerEvents: 'none' }}/>
      <div style={{ position: 'absolute', bottom: -40, left: 80, width: 140, height: 140, borderRadius: '50%', background: 'var(--accent)', opacity: 0.04, filter: 'blur(50px)', pointerEvents: 'none' }}/>

      <div style={{ textAlign: 'center', minWidth: 150 }}>
        <div style={{ fontSize: '0.6rem', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.16em', color: 'var(--primary)', marginBottom: '0.4rem' }}>
          Note globale
        </div>
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 4 }}>
          <span style={{ fontSize: '6rem', fontWeight: 900, lineHeight: 1, color: 'var(--text-main)', letterSpacing: '-0.05em' }}>
            {ev.note_globale}
          </span>
          <span style={{ fontSize: '1.4rem', fontWeight: 700, color: 'var(--text-muted)', marginBottom: 6 }}>/20</span>
        </div>
        <div style={{ marginTop: '0.6rem', display: 'flex', justifyContent: 'center' }}>
          <Stars score={ev.note_globale} size={16}/>
        </div>
      </div>

      <div style={{ alignSelf: 'stretch', backgroundColor: 'var(--surface-border)' }}/>

      <div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1.1rem' }}>
          <div style={{ width: 42, height: 42, borderRadius: 13, backgroundColor: 'var(--success-light)', color: 'var(--success)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
            <ShieldCheck size={21}/>
          </div>
          <div>
            <div style={{ fontWeight: 800, fontSize: '1.05rem', color: 'var(--text-main)' }}>Évaluation Entreprise</div>
            <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 2 }}>Évaluation officielle par l'employeur</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          {ev.recommanderait && <RecommendBadge value={ev.recommanderait}/>}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', backgroundColor: 'var(--primary-light)', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--primary)' }}>
            <Building2 size={13}/> {ev.entreprise_nom}
          </span>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', backgroundColor: 'var(--success-light)', borderRadius: 99, fontSize: '0.78rem', fontWeight: 600, color: 'var(--success)' }}>
            <CheckCircle2 size={13}/> Certification validée
          </span>
        </div>
      </div>
    </div>

    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.85rem' }}>
        <BarChart3 size={15} color="var(--primary)"/>
        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
          Compétences évaluées
        </span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.85rem' }}>
        {COMPETENCIES.map(c => (
          <CompetencyCard key={c.key} label={c.label} value={ev[c.key] ?? 0} color={c.color} bg={c.bg}/>
        ))}
      </div>
    </div>

    <div className="glass-panel" style={{ padding: '1.5rem 1.75rem' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.9rem' }}>
        <MessageSquare size={15} color="var(--primary)"/>
        <span style={{ fontSize: '0.7rem', fontWeight: 800, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.12em' }}>
          Synthèse du tuteur
        </span>
      </div>
      <p style={{ margin: 0, fontSize: '0.93rem', lineHeight: 1.85, color: 'var(--text-main)', fontStyle: ev.commentaires ? 'italic' : 'normal', opacity: ev.commentaires ? 1 : 0.5, borderLeft: '3px solid var(--primary-light)', paddingLeft: '1rem' }}>
        {ev.commentaires || 'Aucun commentaire pour cette évaluation.'}
      </p>
    </div>
  </div>
);


const EmptyState = () => (
  <div className="glass-panel" style={{ textAlign: 'center', padding: '7rem 2rem', border: '2px dashed var(--surface-border)' }}>
    <div style={{ width: 80, height: 80, borderRadius: 24, backgroundColor: 'var(--surface-hover)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 1.75rem' }}>
      <Award size={40} color="var(--primary)"/>
    </div>
    <h2 style={{ fontSize: '1.75rem', fontWeight: 900, color: 'var(--text-main)', marginBottom: '0.75rem' }}>
      Aucune évaluation disponible
    </h2>
    <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', lineHeight: 1.7, maxWidth: 480, margin: '0 auto' }}>
      Vos tuteurs n'ont pas encore publié d'évaluation. Elle apparaîtra ici une fois votre stage terminé.
    </p>
  </div>
);

export default function Evaluations() {
  const [activeEvalId, setActiveEvalId] = useState(null);

  const { data: evalsData, isLoading: evalsLoading } = useQuery({
    queryKey: ['my-evaluations'],
    queryFn: () => api.get('evaluations/').then(r => r.data),
  });

  const evals = useMemo(
    () => (Array.isArray(evalsData) ? evalsData : (evalsData?.results ?? [])),
    [evalsData],
  );

  const activeEval = useMemo(
    () => (activeEvalId ? evals.find(e => e.id_evaluation === activeEvalId) : evals[0]) ?? null,
    [evals, activeEvalId],
  );
  const activeIndex = evals.findIndex(e => e.id_evaluation === activeEval?.id_evaluation);
  const prevEval    = activeIndex > 0 ? evals[activeIndex - 1] : null;
  const scoreDelta  = prevEval ? activeEval.note_globale - prevEval.note_globale : null;

  if (evalsLoading) return <SkeletonLoader variant="cards" />;

  return (
    <div className="animate-fade-in" style={{ maxWidth: 900, margin: '0 auto' }}>

      {/* Page header */}
      <div style={{ marginBottom: '2rem' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.5rem', color: 'var(--primary)', fontWeight: 700, fontSize: '0.68rem', textTransform: 'uppercase', letterSpacing: '0.15em', marginBottom: '0.75rem', padding: '0.3rem 0.75rem', backgroundColor: 'var(--primary-light)', borderRadius: 6, border: '1px solid rgba(99,102,241,.2)' }}>
          <BarChart3 size={12}/> Rapport de Compétences
        </div>
        <h1 style={{ fontSize: 'clamp(1.8rem,4vw,2.5rem)', fontWeight: 900, color: 'var(--text-main)', letterSpacing: '-0.03em', margin: 0, lineHeight: 1.1 }}>
          Mes <span className="gradient-text">Évaluations</span>
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', margin: '0.5rem 0 0' }}>
          Analysez votre progression professionnelle et complétez votre bilan de stage.
        </p>
      </div>

      {/* ── Enterprise evaluations ── */}
      <>
          {!evals.length ? <EmptyState/> : (
            <>
              {evals.length > 1 && (
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
                  {evals.map(ev => {
                    const isActive = ev.id_evaluation === activeEval?.id_evaluation;
                    const dateStr  = ev.date_evaluation
                      ? new Date(ev.date_evaluation).toLocaleDateString('fr-FR', { month: 'short', year: 'numeric' })
                      : null;
                    return (
                      <button
                        key={ev.id_evaluation}
                        onClick={() => setActiveEvalId(ev.id_evaluation)}
                        style={{
                          display: 'inline-flex', alignItems: 'center', gap: '0.5rem',
                          padding: '0.5rem 1rem', borderRadius: 99,
                          border: `1px solid ${isActive ? 'var(--primary)' : 'var(--surface-border)'}`,
                          backgroundColor: isActive ? 'var(--primary)' : 'var(--surface-card)',
                          color: isActive ? '#fff' : 'var(--text-muted)',
                          fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer',
                          transition: 'all .15s ease',
                          boxShadow: isActive ? '0 2px 10px rgba(99,102,241,.25)' : 'none',
                        }}
                      >
                        <Building2 size={13}/>
                        {ev.entreprise_nom || `Stage #${ev.id_evaluation}`}
                        {dateStr && (
                          <span style={{ opacity: 0.65, fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 3 }}>
                            <CalendarDays size={11}/>{dateStr}
                          </span>
                        )}
                        <span style={{ padding: '1px 7px', borderRadius: 99, backgroundColor: isActive ? 'rgba(255,255,255,0.2)' : 'var(--surface-hover)', fontSize: '0.72rem', fontWeight: 800 }}>
                          {ev.note_globale}/20
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {prevEval && scoreDelta !== null && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.65rem 1rem', marginBottom: '1.25rem', backgroundColor: scoreDelta >= 0 ? 'var(--success-light)' : 'var(--error-light)', border: `1px solid ${scoreDelta >= 0 ? 'rgba(16,185,129,.25)' : 'rgba(239,68,68,.25)'}`, borderRadius: 10, fontSize: '0.84rem', fontWeight: 600, color: scoreDelta >= 0 ? 'var(--success)' : 'var(--error)' }}>
                  {scoreDelta >= 0 ? <TrendingUp size={15}/> : <TrendingDown size={15}/>}
                  {scoreDelta > 0  ? `+${scoreDelta.toFixed(1)} pts de progression par rapport à "${prevEval.entreprise_nom}"`
                  : scoreDelta < 0 ? `${scoreDelta.toFixed(1)} pts par rapport à "${prevEval.entreprise_nom}"`
                  : `Score stable par rapport à "${prevEval.entreprise_nom}"`}
                </div>
              )}

              {activeEval && <EvalContent ev={activeEval}/>}
            </>
          )}
      </>
    </div>
  );
}
