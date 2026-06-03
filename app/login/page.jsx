
'use client';
import { useState } from 'react';
import { API, setToken, setUser } from '../utils';

export default function LoginPage() {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('admin');
  const [password, setPassword] = useState('admin');
  const [asAdmin, setAsAdmin] = useState(true);
  const [msg, setMsg] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setMsg('');
    try {
      if (isRegister) {
        const r = await fetch(`${API}/api/auth/register`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password, role: asAdmin ? 'admin' : 'user' })
        });
        if (!r.ok) throw new Error((await r.json()).message || 'Register failed');
        setMsg('สมัครสำเร็จ ลองล็อกอิน');
        setIsRegister(false);
      } else {
        const r = await fetch(`${API}/api/auth/login`, {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username, password })
        });
        const data = await r.json();
        if (!r.ok) throw new Error(data.message || 'Login failed');
        setToken(data.token);
        setUser(data.user);
        setMsg('เข้าสู่ระบบสำเร็จ ✔');
      }
    } catch (e) {
      setMsg(e.message);
    }
  }

  return (
    <div>
      <h1 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>{isRegister ? 'สมัครสมาชิก' : 'เข้าสู่ระบบ'}</h1>
      <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8, maxWidth: 360 }}>
        <input value={username} onChange={e => setUsername(e.target.value)} placeholder="username" style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
        <input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="password" style={{ padding: 8, borderRadius: 8, border: '1px solid #ddd' }} />
        {isRegister && (
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input type="checkbox" checked={asAdmin} onChange={e => setAsAdmin(e.target.checked)} />
            สมัครเป็น Admin (demo)
          </label>
        )}
        <button type="submit" style={{ padding: '8px 12px', borderRadius: 8, border: '1px solid #ddd', cursor: 'pointer' }}>
          {isRegister ? 'สมัคร' : 'ล็อกอิน'}
        </button>
      </form>
      <div style={{ marginTop: 8 }}>
        <button onClick={() => setIsRegister(v => !v)} style={{ padding: '6px 10px', borderRadius: 8, border: '1px solid #ddd', cursor: 'pointer' }}>
          {isRegister ? 'มีบัญชีแล้ว? ไปล็อกอิน' : 'ยังไม่มีบัญชี? สมัครสมาชิก'}
        </button>
      </div>
      {msg && <p style={{ marginTop: 12, color: '#555' }}>{msg}</p>}
      <p style={{ marginTop: 12, color: '#777' }}>* ข้อมูลผู้ใช้เก็บในหน่วยความจำเซิร์ฟเวอร์ (Prototype)</p>
    </div>
  );
}
