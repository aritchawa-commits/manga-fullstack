// frontend/app/ClientUser.jsx
"use client";

import { useEffect, useState } from "react";

/** ตัวอย่าง util ดึง user ฝั่ง client เท่านั้น */
function getClientUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export default function ClientUser() {
  const [mounted, setMounted] = useState(false);
  const [user, setUser] = useState(null);

  useEffect(() => {
    setMounted(true);
    setUser(getClientUser());
  }, []);

  // SSR จะได้ div ว่าง ๆ ที่คงที่ และหลัง mount ค่อยใส่ข้อมูลผู้ใช้
  return (
    <div style={{ marginLeft: "auto", color: "#666" }}>
      {mounted && user ? (
        // แสดงสถานะผู้ใช้แบบไม่สร้าง <a> เพื่อเลี่ยง mismatch
        <span>👤 {user.username} ({user.role})</span>
      ) : (
        <span>Guest</span>
      )}
    </div>
  );
}
