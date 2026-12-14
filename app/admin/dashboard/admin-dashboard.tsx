"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type User = { username: string };
type Stats = { total_siswa: number; total_guru: number; total_kelas: number; total_jurusan: number; total_mata_pelajaran: number };
const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function AdminDashboard() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const savedUser = localStorage.getItem("user");
    if (!token || role !== "admin") { router.push("/login"); return; }
    if (savedUser) setUser(JSON.parse(savedUser) as User);

    fetch(`${apiUrl}/api/dashboard`, { headers: { Authorization: `Bearer ${token}` } })
      .then(async (response) => {
        let data: any = null;
        try {
          data = await response.json();
        } catch (e) {
          throw new Error("Respon server tidak valid atau backend belum diperbarui");
        }
        if (!response.ok) throw new Error(data?.message || "Gagal memuat statistik");
        setStats(data);
      })
      .catch((err: Error) => setError(err.message));
  }, [router]);

  const logout = () => { localStorage.removeItem("token"); localStorage.removeItem("role"); localStorage.removeItem("user"); router.push("/"); };
  const cards = [
    ["Total Siswa", stats?.total_siswa, "bg-primary-soft text-primary-text"],
    ["Total Guru", stats?.total_guru, "bg-success-soft text-success"],
    ["Total Kelas", stats?.total_kelas, "bg-accent-purple-soft text-accent-purple"],
    ["Total Jurusan", stats?.total_jurusan, "bg-warning-soft text-warning"],
    ["Mata Pelajaran", stats?.total_mata_pelajaran, "bg-info-soft text-info-strong"],
  ] as const;

  if (!user) return <div className="p-10 text-center">Memuat dashboard...</div>;
  return (
    <main className="min-h-screen bg-app p-8 text-ink">
      <div className="mx-auto max-w-5xl rounded-xl border border-line bg-surface p-8 shadow-sm">
        <h1 className="text-2xl font-bold text-ink-strong">Dashboard Admin</h1>
        <p className="mt-2 text-ink-secondary">Selamat datang kembali, <strong>{user.username}</strong>!</p>
        {error && <p className="mt-5 rounded-lg bg-danger-soft p-3 text-sm text-danger-strong">{error}</p>}
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(([label, total, color]) => (
            <div key={label} className={`rounded-lg border border-line-subtle p-4 ${color}`}>
              <h2 className="text-sm font-semibold">{label}</h2>
              <p className="mt-1 text-3xl font-bold">{total ?? "..."}</p>
            </div>
          ))}
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link href="/admin/siswa" className="rounded-lg bg-primary-deep px-4 py-2.5 text-sm font-semibold text-on-primary hover:bg-primary-ocean">
            Kelola Data Siswa
          </Link>
          <button onClick={logout} className="rounded-lg bg-danger-soft px-4 py-2.5 text-sm font-semibold text-danger hover:bg-danger-soft-strong">
            Logout
          </button>
        </div>
      </div>
    </main>
  );
}
