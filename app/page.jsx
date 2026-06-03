'use client';
import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';

export default function Home() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('http://localhost:4000/api/series')
      .then(r => r.json())
      .then(data => setList(Array.isArray(data) ? data : []))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const normalize = v => (v || '').toLowerCase().trim();
  const isManga = s => {
    const t = normalize(s.type) || normalize(s.category);
    const tagged = (s.tags || []).map(x => normalize(x));
    return t === 'manga' || t === 'มังงะ' || tagged.includes('manga') || tagged.includes('มังงะ');
  };
  const isNovel = s => {
    const t = normalize(s.type) || normalize(s.category);
    const tagged = (s.tags || []).map(x => normalize(x));
    return t === 'novel' || t === 'นิยาย' || t === 'light novel' || tagged.includes('novel') || tagged.includes('นิยาย');
  };
  const sortByUpdated = (a, b) => {
    const da = a.updatedAt ? new Date(a.updatedAt).getTime() : 0;
    const db = b.updatedAt ? new Date(b.updatedAt).getTime() : 0;
    return db - da;
  };

  const { manga, novels } = useMemo(() => {
    const mangaList = list.filter(isManga).sort(sortByUpdated);
    const novelList = list.filter(isNovel).sort(sortByUpdated);
    return { manga: mangaList, novels: novelList };
  }, [list]);

  // สไตล์หัวข้อหมวด (มังงะ/นิยาย)
  const sectionTitleStyle = {
    fontSize: 50,
    fontWeight: 800,
    margin: 0,
    letterSpacing: '0.2px'
  };

  const CardGrid = ({ items }) => (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(180px, 1fr))', gap: 16 }}>
      {items.map(s => {
        const href = s.slug ? `/series/${s.slug}` : `/series/${s.id}`;
        const cover = s.coverUrl || '/placeholder-cover.png';
        const cat = isManga(s) ? 'มังงะ' : isNovel(s) ? 'นิยาย' : '';
        return (
          <Link key={s.id} href={href} style={{ textDecoration: 'none', color: 'inherit' }}>
            <div style={{ border: '1px solid #eee', borderRadius: 8, overflow: 'hidden', background: '#fff' }}>
              <div style={{ position: 'relative' }}>
                <img src={cover} alt={s.title} style={{ width: '100%', height: 260, objectFit: 'cover', display: 'block' }} />
                {cat && (
                  <span style={{ position: 'absolute', top: 8, left: 8, padding: '4px 8px', fontSize: 12, fontWeight: 700, background: 'rgba(0,0,0,0.6)', color: '#fff', borderRadius: 6 }}>
                    {cat}
                  </span>
                )}
              </div>
              <div style={{ padding: 10 }}>
                <div style={{
                  fontSize: 14,
                  fontWeight: 800,    
                  color: '#111',       
                  lineHeight: 1.3,
                  overflow: 'hidden',
                  display: '-webkit-box',
                  WebkitLineClamp: 2,
                  WebkitBoxOrient: 'vertical',
                  minHeight: 36
                }}>
                  {s.title}
                </div>
                {s.updatedAt && (
                  <div style={{ marginTop: 6, fontSize: 12, color: '#000000ff' }}>
                    อัพเดท: {new Date(s.updatedAt).toLocaleDateString('th-TH')}
                  </div>
                )}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );

  if (loading) return <div style={{ padding: 12 }}>กำลังโหลด...</div>;

  return (
    <div>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 12 }}>อัพเดทล่าสุด</h1>

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
        <h2 style={sectionTitleStyle}>มังงะ</h2>
        <span style={{ fontSize: 12, color: '#888' }}>{manga.length} เรื่อง</span>
      </div>
      {manga.length ? <CardGrid items={manga} /> : <div style={{ padding: '8px 0', color: '#666' }}>ยังไม่มีรายการมังงะ</div>}

      <div style={{ height: 24 }} />

      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 8 }}>
        <h2 style={sectionTitleStyle}>นิยาย</h2>
        <span style={{ fontSize: 12, color: '#888' }}>{novels.length} เรื่อง</span>
      </div>
      {novels.length ? <CardGrid items={novels} /> : <div style={{ padding: '8px 0', color: '#666' }}>ยังไม่มีรายการนิยาย</div>}
    </div>
  );
}
