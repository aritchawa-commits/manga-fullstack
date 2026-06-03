
'use client';
import { useEffect, useState } from 'react';
import { API, getFavs } from '../utils';

export default function LibraryPage() {
  const [items, setItems] = useState([]);

  useEffect(() => {
    const favs = getFavs();
    if (favs.length === 0) return setItems([]);
    fetch(`${API}/api/series`)
      .then(r => r.json())
      .then(all => setItems(all.filter(s => favs.includes(s.id))));
  }, []);

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>Library ของฉัน</h1>
      {items.length === 0 && <p>ยังไม่มีเรื่องที่ติดตาม</p>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
        {items.map(s => (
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
