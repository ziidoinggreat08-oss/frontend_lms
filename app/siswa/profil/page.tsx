"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function SiswaProfilPage() {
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
        console.error("Gagal memuat profil siswa:", err);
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
        Memuat data profil siswa dari database...
      </div>
    );
  }

  const p = profile || {};

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      {/* Header Info */}
      <div className="bg-surface p-6 rounded-2xl border border-line/80 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft text-[11px] font-bold text-primary-text mb-2 border border-on-primary-muted">
          <span>🎓</span>
          <span>Kartu Identitas Digital Siswa (View-Only)</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-ink tracking-tight">
          Profil Peserta Didik
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Identitas resmi kesiswaan terdaftar di platform pembelajaran SMK Citra Negara.
        </p>
      </div>

      {/* Main Profile Card (Digital Student Card) */}
      <div className="bg-surface rounded-3xl border border-line/80 overflow-hidden shadow-xs">
        {/* Cover Banner Mewah dengan Avatar & Nama Bersih di Dalamnya */}
        <div className="bg-gradient-to-r from-primary-deep via-primary-hover to-primary p-6 sm:p-8 rounded-t-3xl relative">
          <div className="absolute right-6 top-6">
            <span className="px-3.5 py-1.5 bg-on-primary/20 backdrop-blur-md rounded-full text-xs font-bold text-on-primary border border-on-primary/20 shadow-xs">
              PESERTA DIDIK AKTIF
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 pt-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-on-primary/10 backdrop-blur-md p-1.5 border border-on-primary/30 shadow-lg shrink-0 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-surface flex items-center justify-center text-3xl sm:text-4xl shadow-xs">
                🎓
              </div>
            </div>
            <div className="text-on-primary space-y-1">
              <h2 className="text-xl sm:text-3xl font-black tracking-tight text-on-primary drop-shadow-sm">
                {p.nama_lengkap || p.username || "-"}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-on-primary-muted flex items-center gap-2">
                <span>NIS: {p.nis && p.nis !== "-" ? p.nis : "-"}</span>
                <span>&bull;</span>
                <span>
                  {p.kelas && p.kelas !== "-" ? p.kelas : "-"}
                  {p.jurusan && p.jurusan !== "-" ? ` (${p.jurusan})` : ""}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Content Details */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Status & Rombel Badge Bar */}
          <div className="flex items-center justify-between p-3.5 bg-app rounded-2xl border border-line-subtle flex-wrap gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-subtle font-medium">Status Kesiswaan:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-success-soft text-success font-bold border border-success-border text-[11px] flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-success-bright"></span>
                {p.status === "aktif" ? "Siswa Aktif" : p.status || "Siswa Aktif"}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs">
              <span className="text-ink-subtle font-medium">Kelas / Rombel:</span>
              <span className="px-2.5 py-0.5 rounded-full bg-primary-soft text-primary-text font-bold border border-primary-border text-[11px]">
                {p.kelas && p.kelas !== "-" ? p.kelas : "-"}
              </span>
            </div>
          </div>

          {/* Grid Informasi Detail Murni Database */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Nomor Induk Siswa (NIS)</p>
              <p className="font-mono font-bold text-ink text-sm">
                {p.nis && p.nis !== "-" ? p.nis : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">NISN Nasional</p>
              <p className="font-mono font-bold text-ink text-sm">
                {p.nisn && p.nisn !== "-" ? p.nisn : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Nama Lengkap</p>
              <p className="font-bold text-ink text-sm">
                {p.nama_lengkap || p.username || "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Jenis Kelamin</p>
              <p className="font-bold text-ink text-sm">
                {p.jenis_kelamin && p.jenis_kelamin !== "-" ? p.jenis_kelamin : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Program Keahlian / Jurusan</p>
              <p className="font-bold text-ink text-sm">
                {p.jurusan && p.jurusan !== "-" ? p.jurusan : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Tempat, Tanggal Lahir</p>
              <p className="font-bold text-ink text-sm">
                {p.tempat_lahir && p.tempat_lahir !== "-" && p.tanggal_lahir && p.tanggal_lahir !== "-"
                  ? `${p.tempat_lahir}, ${p.tanggal_lahir}`
                  : p.tempat_lahir && p.tempat_lahir !== "-"
                  ? p.tempat_lahir
                  : p.tanggal_lahir && p.tanggal_lahir !== "-"
                  ? p.tanggal_lahir
                  : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Username Login</p>
              <p className="font-mono font-bold text-ink text-sm">
                @{p.username || "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Email Terdaftar</p>
              <p className="font-bold text-ink text-sm">
                {p.email || "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Nomor Telepon / WhatsApp</p>
              <p className="font-mono font-bold text-ink text-sm">
                {p.no_telepon && p.no_telepon !== "-" ? p.no_telepon : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Alamat Tempat Tinggal</p>
              <p className="font-medium text-ink-body text-xs">
                {p.alamat && p.alamat !== "-" ? p.alamat : "-"}
              </p>
            </div>
          </div>

          {/* Kotak Catatan Kebijakan Resmi */}
          <div className="p-4 rounded-2xl bg-primary-soft/60 border border-on-primary-muted flex items-start gap-3 text-xs text-primary-text">
            <span className="text-base shrink-0">ℹ️</span>
            <div className="space-y-0.5">
              <p className="font-bold">Informasi Akun Kesiswaan Terpusat</p>
              <p className="text-primary-text/80 leading-relaxed">
                Seluruh data identitas siswa, kelas rombel, dan akun login terdaftar secara resmi di database sekolah. Apabila terdapat kesalahan penulisan nama, NIS, atau pergantian kontak, silakan lapor kepada Wali Kelas atau Administrator Sekolah.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
