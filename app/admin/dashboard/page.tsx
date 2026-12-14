"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Stats = {
  total_siswa: number;
  total_guru: number;
  total_kelas: number;
  total_jurusan: number;
  total_mapel: number;
  total_mata_pelajaran?: number;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await fetch(`${API_URL}/api/dashboard`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });
        if (response.status === 401 || response.status === 403) {
          router.push("/login");
          return;
        }

        let data: any = null;
        try {
          data = await response.json();
        } catch (jsonErr) {
          throw new Error("Respon server tidak valid atau server backend belum diperbarui");
        }

        if (!response.ok) throw new Error(data?.message || "Gagal mengambil data statistik");
        setStats(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, [router]);

  const cards = [
    { title: "Total Siswa", count: stats?.total_siswa ?? 0, icon: "👨‍🎓", href: "/admin/siswa", color: "from-info to-accent-indigo" },
    { title: "Total Guru", count: stats?.total_guru ?? 0, icon: "👨‍🏫", href: "/admin/guru", color: "from-success-bright to-accent-teal" },
    { title: "Total Kelas", count: stats?.total_kelas ?? 0, icon: "🏫", href: "/admin/kelas", color: "from-accent-purple to-accent-purple" },
    { title: "Total Jurusan", count: stats?.total_jurusan ?? 0, icon: "🏢", href: "/admin/jurusan", color: "from-warning-bright to-warning-bright" },
    { title: "Mata Pelajaran", count: stats?.total_mapel ?? stats?.total_mata_pelajaran ?? 0, icon: "📚", href: "/admin/mata-pelajaran", color: "from-danger to-accent-rose" },
  ];

  const quickNav = [
    { label: "Kelola Siswa", href: "/admin/siswa", desc: "Data siswa, kelas, dan jurusan", icon: "👨‍🎓" },
    { label: "Kelola Guru", href: "/admin/guru", desc: "Manajemen akun dan data staf pengajar", icon: "👨‍🏫" },
    { label: "Jurusan & Kelas", href: "/admin/kelas", desc: "Daftar kompetensi keahlian dan rombel", icon: "🏢" },
    { label: "Mata Pelajaran", href: "/admin/mata-pelajaran", desc: "Kurikulum & silabus mata pelajaran", icon: "📚" },
    { label: "Kurikulum", href: "/admin/kurikulum", desc: "Tim penanggung jawab kurikulum", icon: "📋" },
    { label: "Kepala Sekolah", href: "/admin/kepala-sekolah", desc: "Profil pimpinan sekolah", icon: "👔" },
  ];

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary to-primary-deep p-8 text-on-primary shadow-md flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Selamat Datang di Edu Class 👋</h1>
          <p className="mt-2 text-on-primary-muted text-sm max-w-xl">
            Sistem Informasi & Manajemen Akademik Sekolah. Pantau dan kelola seluruh data akademik dalam satu portal terpadu.
          </p>
        </div>
        <div className="shrink-0 bg-on-primary/10 backdrop-blur-sm border border-on-primary/20 px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider text-on-primary-muted">
          Admin Control Center
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-danger-soft p-4 text-sm text-danger border border-danger-border">
          ⚠️ {error}
        </div>
      )}

      {/* Stat Cards Grid */}
      <div>
        <h2 className="text-lg font-bold text-ink mb-4">Ringkasan Data Akademik</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
          {cards.map((c) => (
            <Link
              key={c.title}
              href={c.href}
              className="group bg-surface p-5 rounded-xl shadow-sm border border-line hover:shadow-md hover:border-info transition flex flex-col justify-between"
            >
              <div className="flex justify-between items-start">
                <span className="text-xs font-semibold text-ink-muted uppercase tracking-wider">{c.title}</span>
                <span className="text-2xl group-hover:scale-110 transition-transform">{c.icon}</span>
              </div>
              <div className="mt-4 flex items-baseline justify-between">
                <span className="text-3xl font-extrabold text-ink">
                  {loading ? (
                    <span className="inline-block h-8 w-12 animate-pulse rounded bg-line" />
                  ) : (
                    c.count
                  )}
                </span>
                <span className="text-xs text-info font-semibold group-hover:underline">
                  Lihat Detail →
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick Nav / Menu Kelola */}
      <div>
        <h2 className="text-lg font-bold text-ink mb-4">Aksi Cepat & Manajemen Modul</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {quickNav.map((nav) => (
            <Link
              key={nav.label}
              href={nav.href}
              className="flex items-center gap-4 bg-surface p-5 rounded-xl shadow-sm border border-line hover:shadow-md hover:border-primary/40 transition group"
            >
              <div className="h-12 w-12 rounded-xl bg-primary-soft text-info flex items-center justify-center text-2xl group-hover:bg-primary group-hover:text-on-primary transition">
                {nav.icon}
              </div>
              <div>
                <h3 className="font-bold text-ink text-sm group-hover:text-primary-text transition">
                  {nav.label}
                </h3>
                <p className="text-xs text-ink-muted mt-0.5">{nav.desc}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
