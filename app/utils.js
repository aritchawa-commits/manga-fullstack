
'use client';
export const API = 'http://localhost:4000';

export function getToken() {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('token');
}
export function setToken(tok) {
  localStorage.setItem('token', tok);
}
export function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || 'null'); } catch { return null; }
}
export function setUser(u) {
  localStorage.setItem('user', JSON.stringify(u));
}

// Favorites helpers
export function getFavs() {
  try { return JSON.parse(localStorage.getItem('favs') || '[]'); } catch { return []; }
}
export function toggleFav(id) {
  const favs = new Set(getFavs());
  if (favs.has(id)) favs.delete(id); else favs.add(id);
  localStorage.setItem('favs', JSON.stringify([...favs]));
  return [...favs];
}
export function isFav(id) {
  return new Set(getFavs()).has(id);
}
