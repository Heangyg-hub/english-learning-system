import { useState, useEffect, useMemo } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Icon } from '@iconify/react';
import { programService } from '../../services/programService';

export default function SessionDetailPage() {
  const { id, levelId, subjectId, sessionId } = useParams();
  const navigate = useNavigate();
  const [level, setLevel] = useState(null);
  const [subject, setSubject] = useState(null);
  const [session, setSession] = useState(null);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const [levelsRes, subjRes, sessRes] = await Promise.all([
          programService.getLevels(id),
          programService.getSubjectById(id, levelId, subjectId),
          programService.getSessionById(id, levelId, subjectId, sessionId),
        ]);
        setLevel(levelsRes.data?.find((l) => l._id === levelId) || null);
        setSubject(subjRes.data);
        setSession(sessRes.data);
      } catch (err) {
        console.error('Failed to load session detail:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id, levelId, subjectId, sessionId]);

  const filteredVocab = useMemo(() => {
    const list = session?.vocabularyIds || [];
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (w) =>
        w.word?.toLowerCase().includes(q) ||
        w.meanings?.some((m) => m.khmerMeaning?.toLowerCase().includes(q))
    );
  }, [session?.vocabularyIds, search]);

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '80px 0' }}>
        <Icon icon="lucide:loader-2" width={40} color="#2563eb" style={{ animation: 'spin 1s linear infinite' }} />
      </div>
    );
  }

  const studyItems = session?.studyItems || [];
  const grammarItems = studyItems.filter((item) => item.type === 'grammar');
  const sentenceItems = studyItems.filter((item) => item.type === 'sentence');
  const measureWords = [
    ...(session?.measureWords || []),
    ...studyItems.filter((item) => item.type === 'measure_word'),
  ];
  const antonyms = session?.antonyms || [];

  return (
    <div className="browse-page">
      {/* ── Top Hero Banner (Centered like reference) ── */}
      <div
        className="browse-hero browse-hero-compact"
        style={{ textAlign: 'center', padding: '3.6rem 1.5rem 1.5rem' }}
      >
        <Link
          to={`/programs/${id}/levels/${levelId}/subjects/${subjectId}`}
          className="browse-back"
        >
          <Icon icon="lucide:arrow-left" width={14} style={{ marginRight: 4 }} />
          <span>Class dates</span>
        </Link>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px' }}>
          <div
            style={{
              width: '52px',
              height: '52px',
              borderRadius: '14px',
              backgroundColor: 'rgba(255, 255, 255, 0.16)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#ffffff',
            }}
          >
            <Icon icon="lucide:book-open" width={26} />
          </div>

          <h1 className="browse-hero-title" style={{ margin: 0, textAlign: 'center' }}>
            {subject?.title || 'Session'}
          </h1>

          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', flexWrap: 'wrap' }}>
            {level?.name && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '5px',
                  padding: '4px 12px',
                  borderRadius: '999px',
                  backgroundColor: 'rgba(255,255,255,0.16)',
                  border: '1px solid rgba(255,255,255,0.2)',
                  fontSize: '12px',
                  color: '#ffffff',
                }}
              >
                <Icon icon="lucide:layers" width={12} />
                {level.name}
              </span>
            )}
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '5px',
                padding: '4px 12px',
                borderRadius: '999px',
                backgroundColor: 'rgba(255,255,255,0.16)',
                border: '1px solid rgba(255,255,255,0.2)',
                fontSize: '12px',
                color: '#ffffff',
              }}
            >
              <Icon icon="lucide:user" width={12} />
              {session?.teacher || subject?.teacher || 'SENGHEANG'}
            </span>
          </div>

          {session?.dateLabel && (
            <div style={{ width: '100%', maxWidth: '420px', marginTop: '4px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '6px',
                  width: '100%',
                  padding: '7px 14px',
                  borderRadius: '12px',
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  border: '1px solid rgba(255,255,255,0.22)',
                  fontSize: '12.5px',
                  color: '#ffffff',
                }}
              >
                <Icon icon="lucide:calendar" width={13} />
                {session.dateLabel}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Section 1: Vocabulary ── */}
      <div style={{ marginTop: '24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>Vocabulary</span>
            <span
              style={{
                padding: '2px 8px',
                borderRadius: '999px',
                backgroundColor: '#ecfdf5',
                color: '#059669',
                fontSize: '12px',
                fontWeight: 700,
              }}
            >
              {filteredVocab.length}
            </span>
          </div>

          <div style={{ position: 'relative', minWidth: '220px' }}>
            <Icon
              icon="lucide:search"
              width={14}
              color="#94a3b8"
              style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search words..."
              style={{
                width: '100%',
                padding: '7px 12px 7px 32px',
                borderRadius: '10px',
                border: '1px solid #e2e8f0',
                backgroundColor: '#ffffff',
                fontSize: '13px',
                outline: 'none',
              }}
            />
          </div>
        </div>

        {filteredVocab.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '40px 16px', color: '#94a3b8' }}>
            <Icon icon="lucide:clipboard-list" width={32} />
            <div style={{ marginTop: '8px', fontSize: '13.5px' }}>No vocabulary for this class date yet</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '12px' }}>
            {filteredVocab.map((w) => (
              <div
                key={w._id}
                onClick={() => navigate(`/dictionary/${w._id}`)}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '14px',
                  padding: '14px 16px',
                  cursor: 'pointer',
                  boxShadow: 'var(--shadow-sm)',
                }}
              >
                <div style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>{w.word}</div>
                {w.pronunciation && <div style={{ fontSize: '12px', color: '#64748b' }}>{w.pronunciation}</div>}
                {w.meanings?.[0]?.khmerMeaning && (
                  <div className="font-khmer" style={{ fontSize: '13.5px', color: '#059669', marginTop: '6px' }}>
                    {w.meanings[0].khmerMeaning}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Section 2: Measure Words / Grammar ── */}
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>Measure Words</span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: '#ecfdf5',
              color: '#059669',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            {measureWords.length}
          </span>
        </div>

        {measureWords.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8' }}>
            <Icon icon="lucide:scale" width={32} />
            <div style={{ marginTop: '8px', fontSize: '13.5px' }}>No measure words for this class date yet</div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {measureWords.map((mw, idx) => (
              <div
                key={mw._id || idx}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '14px 16px',
                }}
              >
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{mw.title}</div>
                {mw.meaning && <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>{mw.meaning}</div>}
                {mw.example && <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>Ex: {mw.example}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Section 3: Antonyms ── */}
      <div style={{ marginTop: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>Antonyms</span>
          <span
            style={{
              padding: '2px 8px',
              borderRadius: '999px',
              backgroundColor: '#ecfdf5',
              color: '#059669',
              fontSize: '12px',
              fontWeight: 700,
            }}
          >
            {antonyms.length}
          </span>
        </div>

        {antonyms.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '36px 16px', color: '#94a3b8' }}>
            <Icon icon="lucide:arrow-left-right" width={32} />
            <div style={{ marginTop: '8px', fontSize: '13.5px' }}>No antonyms for this class date yet</div>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '10px' }}>
            {antonyms.map((item, idx) => (
              <div
                key={item._id || idx}
                style={{
                  backgroundColor: '#ffffff',
                  border: '1px solid #e2e8f0',
                  borderRadius: '12px',
                  padding: '12px 16px',
                }}
              >
                <div style={{ fontWeight: 700, color: '#0f172a' }}>
                  {item.word} <span style={{ color: '#94a3b8' }}>↔</span>{' '}
                  <span style={{ color: '#e11d48' }}>{item.antonym}</span>
                </div>
                {item.meaning && <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '4px' }}>{item.meaning}</div>}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* ── Section 4: Grammar ── */}
      {grammarItems.length > 0 && (
        <div style={{ marginTop: '32px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>Grammar</span>
            <span style={{ padding: '2px 8px', borderRadius: '999px', backgroundColor: '#ecfdf5', color: '#059669', fontSize: '12px', fontWeight: 700 }}>
              {grammarItems.length}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {grammarItems.map((g) => (
              <div key={g._id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{g.title}</div>
                {g.khmerMeaning && <div className="font-khmer" style={{ fontSize: '13.5px', color: '#059669', marginTop: '4px' }}>{g.khmerMeaning}</div>}
                {g.explanation && <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>{g.explanation}</div>}
                {g.example && <div style={{ fontSize: '12.5px', color: '#64748b', marginTop: '6px' }}>Ex: {g.example} {g.exampleKhmer ? `— ${g.exampleKhmer}` : ''}</div>}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ── Section 5: Sentences ── */}
      {sentenceItems.length > 0 && (
        <div style={{ marginTop: '32px', paddingBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
            <span style={{ fontWeight: 700, fontSize: '15px', color: '#0f172a' }}>Sentences</span>
            <span style={{ padding: '2px 8px', borderRadius: '999px', backgroundColor: '#ecfdf5', color: '#059669', fontSize: '12px', fontWeight: 700 }}>
              {sentenceItems.length}
            </span>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {sentenceItems.map((s) => (
              <div key={s._id} style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '14px 16px' }}>
                <div style={{ fontWeight: 700, color: '#0f172a' }}>{s.title}</div>
                {s.khmerMeaning && <div className="font-khmer" style={{ fontSize: '13.5px', color: '#059669', marginTop: '4px' }}>{s.khmerMeaning}</div>}
                {s.explanation && <div style={{ fontSize: '13px', color: '#475569', marginTop: '4px' }}>{s.explanation}</div>}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
