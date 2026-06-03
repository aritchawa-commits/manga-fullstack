
'use client';
import { useEffect, useState } from 'react';
import { API } from '../utils';

export default function SearchPage() {
  const [q, setQ] = useState('');
  const [resu, setResu] = useState([]);

  function doSearch(e) {
    e?.preventDefault();
    fetch(`${API}/api/search?q=` + encodeURIComponent(q))
      .then(r => r.json())
      .then(setResu);
  }

  useEffect(() => { if (q.length === 0) setResu([]); }, [q]);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>ค้นหา</h1>
      <form onSubmit={doSearch} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input value={q} onChange={e => setQ(e.target.value)} placeholder="ชื่อเรื่อง / ผู้เขียน / แท็ก"
          style={{ flex: 1, padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
        <button type="submit" style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', cursor: 'pointer' }}>ค้นหา</button>
      </form>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
        {resu.map(s => (
          <a key={s.id} href={`/series/${s.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ border: '1px solid #eee', borderRadius: 8, overflow: 'hidden' }}>
              <img src={s.coverUrl} alt={s.title} style={{ width: '100%', height: 260, objectFit: 'cover' }} />
              <div style={{ padding: 8 }}>
                <div style={{ fontWeight: 700 }}>{s.title}</div>
                <div style={{ color: '#666', fontSize: 13 }}>{s.author}</div>
              </div>
            </div>
          </a>
        ))}
      </div>
    </div>
  );
}
