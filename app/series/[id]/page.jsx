
'use client';
import { useEffect, useState } from 'react';
import { API, getFavs, toggleFav, isFav } from '../../utils';

export default function SeriesPage({ params }) {
  const { id } = params;
  const sid = Number(id);
  const [series, setSeries] = useState(null);
  const [chapters, setChapters] = useState([]);
  const [fav, setFav] = useState(false);

  useEffect(() => {
    fetch(`${API}/api/series/${id}`).then(r => r.json()).then(setSeries);
    fetch(`${API}/api/series/${id}/chapters`).then(r => r.json()).then(setChapters);
    setFav(isFav(sid));
  }, [id]);

  if (!series) return <p>กำลังโหลด...</p>;

  return (
    <div>
      <div style={{ display: 'flex', gap: 16 }}>
        <img src={series.coverUrl} alt={series.title} style={{ width: 180, height: 260, objectFit: 'cover', borderRadius: 8 }} />
        <div>
          <h1 style={{ margin: 0 }}>{series.title}</h1>
          <div style={{ color: '#666' }}>by {series.author}</div>
          <p style={{ marginTop: 8 }}>{series.description}</p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {series.tags?.map(t => (
              <span key={t} style={{ background: '#7d8086ff', padding: '4px 8px', borderRadius: 999, fontSize: 12 }}>{t}</span>
            ))}
          </div>
          <button
            onClick={() => setFav(toggleFav(sid).includes(sid))}
            style={{ marginTop: 12, padding: '8px 12px', borderRadius: 8, border: '1px solid #7d8086ff', cursor: 'pointer' }}
          >
            {fav ? '★ เลิกติดตาม' : '☆ ติดตาม (Add to Library)'}
          </button>
        </div>
      </div>

      <h2 style={{ marginTop: 24 }}>ตอน</h2>
      <ul>
        {chapters.map(c => (
          <li key={c.id}>
            <a href={`/chapter/${c.id}`} style={{ textDecoration: 'none' }}>
              ตอนที่ {c.number}: {c.title}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
