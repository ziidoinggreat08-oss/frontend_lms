"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function AdminProfilPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const token = localStorage.getItem("token") || "";
        if (!token) {
          router.push("/login");
          return;
        }

        const res = await fetch(`${api}/api/profil/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (res.ok) {
          const contentType = res.headers.get("content-type");
          if (contentType && contentType.includes("application/json")) {
            const data = await res.json();
            if (data && typeof data === "object") {
              setProfile(data);
            }
          }
        }
      } catch (err) {
        console.error("Gagal memuat profil admin:", err);
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, [router]);

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-ink-subtle">
        <div className="animate-spin w-8 h-8 border-3 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
        Memuat profil administrator dari database...
      </div>
    );
  }

  const p = profile || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header Info */}
      <div className="bg-surface p-6 rounded-2xl border border-line/80 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft text-[11px] font-bold text-primary-text mb-2 border border-on-primary-muted">
          <span>🛡️</span>
          <span>Identitas Administrator Sistem (View-Only)</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-ink tracking-tight">
          Profil Administrator
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Identitas resmi akun pengelola sistem Edu Class LMS.
        </p>
      </div>

      {/* Main Profile Card (Digital ID Card) */}
      <div className="bg-surface rounded-3xl border border-line/80 overflow-hidden shadow-xs">
        {/* Cover Banner Mewah dengan Avatar & Nama di Dalamnya */}
        <div className="bg-gradient-to-r from-primary-deep via-primary-navy to-primary p-6 sm:p-8 rounded-t-3xl relative">
          <div className="absolute right-6 top-6">
            <span className="px-3.5 py-1.5 bg-on-primary/20 backdrop-blur-md rounded-full text-xs font-bold text-on-primary border border-on-primary/20 shadow-xs">
              EDU CLASS ADMIN
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 pt-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-on-primary/10 backdrop-blur-md p-1.5 border border-on-primary/30 shadow-lg shrink-0 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-surface flex items-center justify-center text-3xl sm:text-4xl font-black text-primary-text shadow-xs">
                🛡️
              </div>
            </div>
            <div className="text-on-primary space-y-1">
              <h2 className="text-xl sm:text-3xl font-black tracking-tight text-on-primary drop-shadow-sm">
                {p.nama_lengkap || p.username || "Administrator"}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-on-primary-muted flex items-center gap-2">
                <span>{p.jabatan || "Administrator Utama"}</span>
                <span>&bull;</span>
                <span>Edu Class Control Center</span>
              </p>
            </div>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Status & Peran Badge Bar */}
          <div className="flex items-center justify-between p-3.5 bg-app rounded-2xl border border-line-subtle">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-subtle font-medium">Status Akun:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success font-bold border border-success-border text-[11px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success-bright"></span>
                Aktif
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-subtle font-medium">Otoritas:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary-text font-bold border border-primary-border text-[11px]">
                Full System Admin
              </span>
            </div>
          </div>

          {/* Grid Informasi Detail Murni Database */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Nama Lengkap</p>
              <p className="font-bold text-ink text-sm">
                {p.nama_lengkap || p.username || "Administrator"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Peran / Jabatan</p>
              <p className="font-bold text-ink text-sm">
                {p.jabatan || "Administrator Utama"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Username Login</p>
              <p className="font-mono font-bold text-ink text-sm">
                @{p.username || "admin"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Email Terdaftar</p>
              <p className="font-bold text-ink text-sm">
                {p.email || "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Nomor Telepon / Kontak</p>
              <p className="font-mono font-bold text-ink text-sm">
                {p.no_telepon && p.no_telepon !== "-" ? p.no_telepon : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Cakupan Tanggung Jawab</p>
              <p className="font-semibold text-ink-body text-xs">
                {p.deskripsi_tugas || "Pengelola seluruh data akademik, pengguna, dan pengaturan sistem."}
              </p>
            </div>
          </div>

          {/* Kotak Catatan Kebijakan Resmi */}
          <div className="p-4 rounded-2xl bg-primary-soft/60 border border-on-primary-muted flex items-start gap-3 text-xs text-primary-text">
            <span className="text-base shrink-0">ℹ️</span>
            <div className="space-y-0.5">
              <p className="font-bold">Kebijakan Pengelolaan Akun</p>
              <p className="text-primary-text/80 leading-relaxed">
                Halaman ini menampilkan ringkasan data identitas pengguna resmi yang tersimpan di sistem. Seluruh penyesuaian kredensial akun dan keamanan terpusat pada panel kontrol Administrator.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
