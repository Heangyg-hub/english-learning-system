import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { programService } from '../../services/programService';

export default function SubjectClassDatesPage() {
  const { id, levelId, subjectId } = useParams();
  const navigate = useNavigate();
  const [subject, setSubject] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [subjRes, sessRes] = await Promise.all([
          programService.getSubjectById(id, levelId, subjectId),
          programService.getSessions(id, levelId, subjectId),
        ]);
        setSubject(subjRes.data);
        setSessions(sessRes.data || []);
      } catch (err) {
        console.error('Failed to load class dates:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, levelId, subjectId]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Icon icon="lucide:loader-2" width={40} color="#2563eb" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  return (
    <div className="browse-page">
      {/* ── Top Hero Banner ── */}
      <div className="browse-hero">
        <Link to={`/programs/${id}/levels/${levelId}`} className="browse-back">
          <Icon icon="lucide:arrow-left" width={14} style={{ marginRight: 4 }} />
          <span>Subjects</span>
        </Link>

        <div className="browse-hero-icon">
          <Icon icon="lucide:calendar" width={24} />
        </div>

        <h1 className="browse-hero-title">{subject?.title || 'Subject'}</h1>
        <p className="browse-hero-sub" style={{ display: 'flex', flexDirection: 'column', gap: '4px', alignItems: 'center' }}>
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <Icon icon="lucide:graduation-cap" width={14} />
            Teacher: {subject?.teacher || 'SENGHEANG'}
          </span>
          <span style={{ opacity: 0.9, fontSize: '13px' }}>
            Choose a class date to open vocabulary, measure words &amp; grammar
          </span>
        </p>
      </div>

      {/* ── Class Dates List ── */}
      <div style={{ marginTop: '20px' }}>
        <div
          style={{
            fontSize: '11.5px',
            fontWeight: 700,
            color: '#64748b',
            letterSpacing: '0.06em',
            textTransform: 'uppercase',
            marginBottom: '12px',
          }}
        >
          PAST CLASSES
        </div>

        {sessions.length === 0 ? (
          <div className="browse-empty-card">
            <div className="browse-empty-icon-wrap">
              <Icon icon="lucide:calendar" width={36} />
            </div>
            <div className="browse-empty-title">No Class Dates Yet</div>
            <p className="browse-empty-desc">
              Class dates for this subject will appear here once added by an administrator.
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {sessions.map((session) => (
              <div
                key={session._id}
                onClick={() =>
                  navigate(
                    `/programs/${id}/levels/${levelId}/subjects/${subjectId}/sessions/${session._id}`
                  )
                }
                style={{
                  backgroundColor: '#ffffff',
                  borderRadius: '16px',
                  border: '1px solid #e2e8f0',
                  padding: '16px 20px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                  transition: 'all 0.18s ease',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#93c5fd';
                  e.currentTarget.style.boxShadow = 'var(--shadow-md)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#e2e8f0';
                  e.currentTarget.style.boxShadow = 'var(--shadow-sm)';
                }}
              >
                <div style={{ marginBottom: '14px' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '4px 10px',
                      borderRadius: '8px',
                      backgroundColor: '#f1f5f9',
                      color: '#334155',
                      fontSize: '12.5px',
                      fontWeight: 600,
                    }}
                  >
                    <Icon icon="lucide:calendar" width={13} />
                    {session.dateLabel}
                  </span>
                </div>

                {/* Word Count Box */}
                <div
                  style={{
                    maxWidth: '300px',
                    margin: '0 auto 14px',
                    padding: '14px',
                    borderRadius: '12px',
                    backgroundColor: '#f8fafc',
                    border: '1px solid #e2e8f0',
                    textAlign: 'center',
                  }}
                >
                  <Icon icon="lucide:languages" width={16} color="#475569" />
                  <div style={{ fontSize: '20px', fontWeight: 800, color: '#059669', lineHeight: 1.2, marginTop: '4px' }}>
                    {session.wordCount || 0}
                  </div>
                  <div style={{ fontSize: '10px', fontWeight: 700, color: '#64748b', letterSpacing: '0.06em' }}>
                    WORDS
                  </div>
                </div>

                {/* Footer Teacher + Arrow */}
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    borderTop: '1px solid #f1f5f9',
                    paddingTop: '12px',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        backgroundColor: '#ecfdf5',
                        color: '#059669',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '12px',
                        fontWeight: 700,
                      }}
                    >
                      {(session.teacher || 'S').charAt(0).toUpperCase()}
                    </span>
                    <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#475569' }}>
                      {session.teacher || 'SENGHEANG'}
                    </span>
                  </div>
                  <span
                    style={{
                      width: '28px',
                      height: '28px',
                      borderRadius: '50%',
                      backgroundColor: '#ecfdf5',
                      color: '#059669',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <Icon icon="lucide:arrow-right" width={15} />
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
