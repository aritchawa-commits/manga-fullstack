'use client';
import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';

export default function ChapterReader() {
  const params = useParams();
  const id = params?.id;
  const [c, setC] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    fetch(`http://localhost:4000/api/chapters/${id}`)
      .then(r => r.json())
      .then(setC)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const [nav, setNav] = useState({ prev: null, next: null });

  useEffect(() => {
    if (!c) return;
    fetch(`http://localhost:4000/api/series/${c.seriesId}/chapters`)
      .then(r => r.json())
      .then(list => {
        const sorted = [...list].sort((a, b) => (a.number - b.number) || (a.id - b.id));
        const idx = sorted.findIndex(x => x.id === c.id);
        const prev = idx > 0 ? sorted[idx - 1] : null;
        const next = idx >= 0 && idx < sorted.length - 1 ? sorted[idx + 1] : null;
        setNav({ prev, next });
      })
      .catch(console.error);
  }, [c]);

  useEffect(() => {
    function onKey(e) {
      if (e.key === 'ArrowRight' && nav.next) {
        window.location.href = `/chapter/${nav.next.id}`;
      } else if (e.key === 'ArrowLeft' && nav.prev) {
        window.location.href = `/chapter/${nav.prev.id}`;
      }
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nav]);

  if (loading) return <div style={{ padding: 12 }}>กำลังโหลด...</div>;
  if (!c) return <div style={{ padding: 12 }}>ไม่พบตอน</div>;

  return (
    <div style={{ maxWidth: 860, margin: '0 auto', padding: '16px 12px', color: '#ddd' }}>
      <h1 style={{ fontSize: 20, fontWeight: 700, marginBottom: 12 }}>
        {c.title} (ตอน {c.number})
      </h1>

      {c.format === 'images' && Array.isArray(c.pages) && c.pages.map((src, i) => (
        <img key={i} src={src} alt={`page-${i+1}`} style={{ width: '100%', display: 'block', marginBottom: 12 }} />
      ))}

      {c.format === 'text' && Array.isArray(c.content) && c.content.map((p, i) => (
        <p key={i} style={{ lineHeight: 1.9, fontSize: 16, margin: '12px 0' }}>
          {p}
        </p>
      ))}

      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginTop: 16 }}>
        <button
          onClick={() => nav.prev && (window.location.href = `/chapter/${nav.prev.id}`)}
          disabled={!nav.prev}
          style={{
            padding: '10px 14px',
            background: nav.prev ? '#222' : '#333',
            color: '#fff',
            border: '1px solid #444',
            borderRadius: 8,
            cursor: nav.prev ? 'pointer' : 'not-allowed'
          }}
          title={nav.prev ? `ตอนก่อนหน้า: ${nav.prev.title || ''} (#${nav.prev.number})` : 'ไม่มีตอนก่อนหน้า'}
        >
          ← ตอนก่อนหน้า
        </button>
        <button
          onClick={() => nav.next && (window.location.href = `/chapter/${nav.next.id}`)}
          disabled={!nav.next}
          style={{
            padding: '10px 14px',
            background: nav.next ? '#4b6b' : '#333',
            color: '#fff',
            border: '1px solid #444',
            borderRadius: 8,
            cursor: nav.next ? 'pointer' : 'not-allowed'
          }}
          title={nav.next ? `ตอนถัดไป: ${nav.next.title || ''} (#${nav.next.number})` : 'ไม่มีตอนถัดไป'}
        >
          ตอนถัดไป →
        </button>
      </div>
    </div>
  );
}
