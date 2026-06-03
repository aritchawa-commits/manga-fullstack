
'use client';
import { useEffect, useState } from 'react';
import { API, getToken, getUser } from '../utils';

export default function AdminPage() {
  const [series, setSeries] = useState([]);
  const user = typeof window !== 'undefined' ? getUser() : null;

  useEffect(() => {
    fetch(`${API}/api/series`).then(r => r.json()).then(setSeries);
  }, []);

  async function createSeries(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const payload = {
      title: form.get('title'),
      author: form.get('author'),
      description: form.get('description'),
      tags: form.get('tags').split(',').map(s => s.trim()).filter(Boolean),
      coverUrl: form.get('coverUrl')
    };
    const r = await fetch(`${API}/api/series`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-token': getToken() || '' },
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    if (!r.ok) return alert(data.message || 'Create failed');
    alert('สร้างเรื่องสำเร็จ');
    location.reload();
  }

  async function createChapter(e) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const sid = Number(form.get('seriesId'));
    const pages = form.get('pages').split('\n').map(s => s.trim()).filter(Boolean);
    const payload = {
      number: Number(form.get('number')),
      title: form.get('title'),
      pages
    };
    const r = await fetch(`${API}/api/series/${sid}/chapters`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-token': getToken() || '' },
      body: JSON.stringify(payload)
    });
    const data = await r.json();
    if (!r.ok) return alert(data.message || 'Create failed');
    alert('สร้างตอนสำเร็จ');
    location.reload();
  }

  if (!user || user.role !== 'admin') {
    return <p>จำเป็นต้องเป็นผู้ดูแลระบบ (Admin) — โปรดล็อกอินเป็น Admin ก่อน</p>;
  }

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>User Upload</h1>

      <section style={{ marginBottom: 24 }}>
        <h2>สร้างเรื่องใหม่</h2>
        <form onSubmit={createSeries} style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
          <input name="title" placeholder="ชื่อเรื่อง" required style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <input name="author" placeholder="ผู้เขียน" required style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <input name="coverUrl" placeholder="ลิงก์รูปปก (URL)" required style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <textarea name="description" placeholder="เรื่องย่อ" rows={3} style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <input name="tags" placeholder="แท็กคั่นด้วย , เช่น Action,Adventure" style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <button type="submit" style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', cursor: 'pointer' }}>สร้างเรื่อง</button>
        </form>
      </section>

      <section>
        <h2>เพิ่มตอนใหม่</h2>
        <form onSubmit={createChapter} style={{ display: 'grid', gap: 8, maxWidth: 520 }}>
          <label>
            เรื่อง:
            <select name="seriesId" style={{ marginLeft: 8 }}>
              {series.map(s => <option key={s.id} value={s.id}>{s.title}</option>)}
            </select>
          </label>
          <input name="number" type="number" placeholder="ตอนที่ (ตัวเลข)" required style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <input name="title" placeholder="ชื่อตอน" required style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <textarea name="pages" placeholder={"วางลิงก์รูป (URL) 1 บรรทัดต่อ 1 หน้า\nเช่น\nhttp://localhost:4000/pages/op1-1.jpg\nhttp://localhost:4000/pages/op1-2.jpg"} rows={6} style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
          <button type="submit" style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', cursor: 'pointer' }}>เพิ่มตอน</button>
        </form>
      </section>
    </div>
  );
}
