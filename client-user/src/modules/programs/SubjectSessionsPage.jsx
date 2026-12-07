import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { programService } from '../../services/programService';

export default function SubjectSessionsPage() {
  const { id, levelId } = useParams();
  const navigate = useNavigate();
  const [level, setLevel] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchSubjects = async () => {
      setLoading(true);
      try {
        const [levelsRes, subjectsRes] = await Promise.all([
          programService.getLevels(id),
          programService.getSubjects(id, levelId),
        ]);
        const currentLevel = levelsRes.data?.find((l) => l._id === levelId) || levelsRes.data?.[0];
        setLevel(currentLevel);
        setSubjects(subjectsRes.data || []);
      } catch (err) {
        console.error('Failed to load subjects:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSubjects();
  }, [id, levelId]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Icon icon="lucide:loader-2" width={40} color="#2563eb" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div className="browse-page">
      {/* ── Top Hero Banner (Subjects) ── */}
      <div className="browse-hero">
        <Link to={`/programs/${id}`} className="browse-back">
          <Icon icon="lucide:arrow-left" width={14} style={{ marginRight: 4 }} />
          <span>Levels</span>
        </Link>

        <div className="browse-hero-icon">
          <Icon icon="lucide:book-open" width={24} />
        </div>

        <h1 className="browse-hero-title">Subjects</h1>
        <p className="browse-hero-sub">{level?.name || 'Curriculum Subjects'}</p>
      </div>

      {/* ── Subjects Grid ── */}
      {subjects.length === 0 ? (
        <div className="browse-empty-card">
          <div className="browse-empty-icon-wrap">
            <Icon icon="lucide:book-open" width={36} />
          </div>
          <div className="browse-empty-title">No Subjects Available Yet</div>
          <p className="browse-empty-desc">
            Subjects for this level will appear here once added by an administrator.
          </p>
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
            gap: '14px',
            marginTop: '16px',
          }}
        >
          {subjects.map((subject) => (
            <div
              key={subject._id}
              onClick={() => navigate(`/programs/${id}/levels/${levelId}/subjects/${subject._id}`)}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                backgroundColor: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                borderLeft: '4px solid #1e3a8a',
                padding: '18px 20px',
                cursor: 'pointer',
                boxShadow: 'var(--shadow-sm)',
                transition: 'all 0.18s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#93c5fd';
                e.currentTarget.style.borderLeftColor = '#1e3a8a';
                e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#e2e8f0';
                e.currentTarget.style.borderLeftColor = '#1e3a8a';
                e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: '16px', color: '#0f172a', marginBottom: '8px' }}>
                  {subject.title}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '12.5px', color: '#64748b' }}>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Icon icon="lucide:user" width={13} />
                    {subject.teacher || 'SENGHEANG'}
                  </span>
                  {subject.lastStudied && (
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                      <Icon icon="lucide:clock" width={13} />
                      Last studied {subject.lastStudied}
                    </span>
                  )}
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                    <Icon icon="lucide:languages" width={13} />
                    {subject.wordCount || 0} words
                  </span>
                </div>
              </div>
              <Icon icon="lucide:chevron-right" width={18} color="#94a3b8" />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
