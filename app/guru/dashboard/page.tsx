"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type GuruDashboardData = {
  nama_guru: string;
  nip: string;
  total_kelas: number;
  total_materi: number;
  total_tugas: number;
  total_kuis: number;
  total_ujian: number;
  kelas_ajar: {
    kelas_id: number;
    nama_kelas: string;
    tingkat: string;
    mapel_id: number;
    nama_mapel: string;
    kode_mapel: string;
  }[];
  materi_terbaru: {
    id: number;
    nama_mapel: string;
    nama_kelas: string;
    judul: string;
    created_at: string;
  }[];
  tugas_terbaru: {
    id: number;
    nama_mapel: string;
    nama_kelas: string;
    judul: string;
    deadline: string;
    total_kumpul: number;
  }[];
};

export default function GuruDashboardPage() {
  const router = useRouter();
  const [data, setData] = useState<GuruDashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [showKelasModal, setShowKelasModal] = useState(false);
  const [showEvaluasiModal, setShowEvaluasiModal] = useState(false);

  const uniqueClasses = Array.from(
    new Map(
      (data?.kelas_ajar || []).map((item) => [item.kelas_id || item.nama_kelas, item.nama_kelas])
    ).values()
  );
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await fetch(`${API_URL}/api/guru/dashboard`, {
          headers: {
            Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
          },
        });
        if (res.status === 401 || res.status === 403) {
          router.push("/login");
          return;
        }
        if (!res.ok) throw new Error("Gagal mengambil data dashboard guru");
        const json = await res.json();
        setData(json);
      } catch (err: any) {
        setError(err.message || "Terjadi kesalahan memuat dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  return (
    <div className="mx-auto max-w-6xl space-y-8">
      {/* Welcome Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-primary-deep to-primary-soft-strong p-8 text-on-primary shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <span className="inline-block bg-on-primary/15 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-2 text-on-primary-muted">
            Portal Pembelajaran Guru
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight">
            Selamat Datang, {data?.nama_guru || "Bapak/Ibu Guru"} 👋
          </h1>
          <p className="mt-1 text-on-primary-muted text-sm max-w-xl">
            NIP: {data?.nip || "-"} • Kelola materi pembelajaran, penugasan, kuis, dan rekap penilaian siswa Anda di sini.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Link
            href="/guru/materi"
            className="bg-surface text-ink-strong px-4 py-2 rounded-xl text-xs font-bold hover:bg-primary-soft transition shadow-xs"
          >
            + Buat Materi
          </Link>
          <Link
            href="/guru/tugas"
            className="bg-primary-text/80 border border-on-primary/20 text-on-primary px-4 py-2 rounded-xl text-xs font-bold hover:bg-info transition shadow-xs"
          >
            + Buat Tugas
          </Link>
          <Link
            href="/guru/nilai"
            className="bg-success-bright text-on-primary px-4 py-2 rounded-xl text-xs font-bold hover:bg-success-bright transition shadow-xs"
          >
            Input Nilai
          </Link>
        </div>
      </div>

      {error && (
        <div className="rounded-xl bg-danger-soft p-4 text-sm text-danger border border-danger-border">
          ⚠️ {error}
        </div>
      )}

      {/* Statistik Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => setShowKelasModal(true)}
          className="group bg-surface p-5 rounded-xl border border-line shadow-xs flex flex-col justify-between text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-primary/50 cursor-pointer"
        >
          <div className="flex justify-between items-center text-ink-muted w-full">
            <span className="text-xs font-semibold uppercase tracking-wider">Kelas Diampu</span>
            <span className="text-2xl">🏫</span>
          </div>
          <div className="mt-3 w-full">
            <p className="text-3xl font-extrabold text-ink-strong">
              {loading ? "..." : data?.total_kelas ?? 0}
            </p>
            <div className="flex flex-wrap items-center gap-1 mt-1.5">
              {loading ? (
                <span className="text-[11px] text-ink-muted">Memuat kelas...</span>
              ) : uniqueClasses.length > 0 ? (
                <>
                  {uniqueClasses.slice(0, 2).map((namaKelas) => (
                    <span
                      key={namaKelas}
                      className="px-2 py-0.5 rounded bg-primary-soft text-primary-text border border-primary-border text-[10px] font-bold"
                    >
                      {namaKelas}
                    </span>
                  ))}
                  {uniqueClasses.length > 2 && (
                    <span className="text-[10px] font-semibold text-ink-muted">
                      +{uniqueClasses.length - 2}
                    </span>
                  )}
                </>
              ) : (
                <span className="text-xs text-ink-muted">Rombongan Belajar</span>
              )}
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              <span className="text-[11px] text-ink-muted">Klik untuk detail</span>
              <span className="text-[11px] font-semibold text-primary-text opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 transition">
                Detail →
              </span>
            </div>
          </div>
        </button>

        <Link
          href="/guru/materi"
          className="group bg-surface p-5 rounded-xl border border-line shadow-xs flex flex-col justify-between text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-primary/50 cursor-pointer"
        >
          <div className="flex justify-between items-center text-ink-muted w-full">
            <span className="text-xs font-semibold uppercase tracking-wider">Materi Aktif</span>
            <span className="text-2xl">📖</span>
          </div>
          <div className="mt-3 w-full">
            <p className="text-3xl font-extrabold text-success-bright">
              {loading ? "..." : data?.total_materi ?? 0}
            </p>
            <div className="flex items-center justify-between gap-2 mt-1">
              <p className="text-xs text-ink-muted">Modul pembelajaran</p>
              <span className="text-[11px] font-semibold text-primary-text opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 transition">
                Buka →
              </span>
            </div>
          </div>
        </Link>

        <Link
          href="/guru/tugas"
          className="group bg-surface p-5 rounded-xl border border-line shadow-xs flex flex-col justify-between text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-primary/50 cursor-pointer"
        >
          <div className="flex justify-between items-center text-ink-muted w-full">
            <span className="text-xs font-semibold uppercase tracking-wider">Tugas Diberikan</span>
            <span className="text-2xl">📝</span>
          </div>
          <div className="mt-3 w-full">
            <p className="text-3xl font-extrabold text-info">
              {loading ? "..." : data?.total_tugas ?? 0}
            </p>
            <div className="flex items-center justify-between gap-2 mt-1">
              <p className="text-xs text-ink-muted">Tugas siswa</p>
              <span className="text-[11px] font-semibold text-primary-text opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 transition">
                Buka →
              </span>
            </div>
          </div>
        </Link>

        <div
          role="button"
          tabIndex={0}
          onClick={() => setShowEvaluasiModal(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              setShowEvaluasiModal(true);
            }
          }}
          className="group bg-surface p-5 rounded-xl border border-line shadow-xs flex flex-col justify-between text-left transition-all duration-200 hover:-translate-y-1 hover:shadow-md hover:border-primary/50 cursor-pointer"
        >
          <div className="flex justify-between items-center text-ink-muted w-full">
            <span className="text-xs font-semibold uppercase tracking-wider">Kuis & Ujian</span>
            <span className="text-2xl">⏱️</span>
          </div>
          <div className="mt-3 w-full">
            <p className="text-3xl font-extrabold text-warning-bright">
              {loading ? "..." : (data?.total_kuis ?? 0) + (data?.total_ujian ?? 0)}
            </p>
            <div className="flex flex-wrap items-center gap-1.5 mt-1.5">
              <Link
                href="/guru/kuis"
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-0.5 rounded bg-primary-soft text-primary-text border border-primary-border hover:bg-primary-soft-strong text-[11px] font-bold transition"
              >
                {data?.total_kuis ?? 0} Kuis
              </Link>
              <Link
                href="/guru/ujian"
                onClick={(e) => e.stopPropagation()}
                className="px-2 py-0.5 rounded bg-warning-soft text-warning border border-warning-border hover:bg-warning-soft-strong text-[11px] font-bold transition"
              >
                {data?.total_ujian ?? 0} Ujian
              </Link>
            </div>
            <div className="flex items-center justify-between gap-2 mt-2">
              <span className="text-[11px] text-ink-muted">Pilih Kuis / Ujian</span>
              <span className="text-[11px] font-semibold text-primary-text opacity-80 group-hover:opacity-100 group-hover:translate-x-0.5 transition">
                Buka →
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Kelas Mengajar & Aktivitas Terbaru */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Kolom 1 & 2: Daftar Kelas yang Diampu */}
        <div id="daftar-kelas" className="lg:col-span-2 bg-surface rounded-xl border border-line shadow-xs p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-base font-bold text-ink">Daftar Kelas & Mata Pelajaran</h2>
            <span className="text-xs text-ink-muted font-medium">Semester Ganjil 2025/2026</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-app text-ink-muted uppercase text-[11px] font-semibold border-b border-line">
                  <th className="p-3">Kelas</th>
                  <th className="p-3">Mata Pelajaran</th>
                  <th className="p-3">Kode</th>
                  <th className="p-3 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-ink-muted text-xs">Memuat kelas...</td>
                  </tr>
                ) : data?.kelas_ajar && data.kelas_ajar.length > 0 ? (
                  data.kelas_ajar.map((item, idx) => (
                    <tr key={idx} className="border-b border-line-subtle hover:bg-app/80 transition text-xs">
                      <td className="p-3 font-bold text-ink">
                        <span className="inline-block bg-primary-soft text-primary-text border border-primary-border px-2 py-0.5 rounded font-bold">
                          {item.nama_kelas}
                        </span>
                      </td>
                      <td className="p-3 font-medium text-ink-body">{item.nama_mapel}</td>
                      <td className="p-3 font-mono text-ink-muted">{item.kode_mapel}</td>
                      <td className="p-3 text-right">
                        <Link
                          href={`/guru/nilai?kelas_id=${item.kelas_id}&mapel_id=${item.mapel_id}`}
                          className="text-xs font-semibold text-ink-strong hover:underline"
                        >
                          Buka Nilai →
                        </Link>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4} className="p-6 text-center text-ink-muted text-xs">Belum ada penugasan mengajar</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Kolom 3: Tugas & Materi Terbaru */}
        <div className="space-y-6">
          {/* Box Tugas Terbaru */}
          <div className="bg-surface rounded-xl border border-line shadow-xs p-5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-ink">Tugas Terbaru</h3>
              <Link href="/guru/tugas" className="text-xs text-ink-strong font-medium hover:underline">
                Semua →
              </Link>
            </div>
            <div className="space-y-3">
              {data?.tugas_terbaru && data.tugas_terbaru.length > 0 ? (
                data.tugas_terbaru.slice(0, 3).map((t) => (
                  <div key={t.id} className="p-3 rounded-lg bg-app border border-line-subtle text-xs">
                    <p className="font-bold text-ink truncate">{t.judul}</p>
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      {t.nama_kelas} • {t.nama_mapel}
                    </p>
                    <p className="text-[10px] text-danger font-medium mt-1">
                      ⏰ Deadline: {t.deadline}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-ink-muted text-xs py-2">Belum ada tugas dibuat.</p>
              )}
            </div>
          </div>

          {/* Box Materi Terbaru */}
          <div className="bg-surface rounded-xl border border-line shadow-xs p-5">
            <div className="flex justify-between items-center mb-3">
              <h3 className="text-sm font-bold text-ink">Materi Terakhir</h3>
              <Link href="/guru/materi" className="text-xs text-ink-strong font-medium hover:underline">
                Semua →
              </Link>
            </div>
            <div className="space-y-3">
              {data?.materi_terbaru && data.materi_terbaru.length > 0 ? (
                data.materi_terbaru.slice(0, 3).map((m) => (
                  <div key={m.id} className="p-3 rounded-lg bg-app border border-line-subtle text-xs">
                    <p className="font-bold text-ink truncate">{m.judul}</p>
                    <p className="text-[11px] text-ink-muted mt-0.5">
                      {m.nama_kelas} • {m.nama_mapel}
                    </p>
                    <p className="text-[10px] text-ink-muted mt-1">
                      📅 Diunggah: {m.created_at}
                    </p>
                  </div>
                ))
              ) : (
                <p className="text-ink-muted text-xs py-2">Belum ada materi pembelajaran.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Modal Detail Kelas Diampu */}
      {showKelasModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/60 backdrop-blur-xs p-4"
          onClick={() => setShowKelasModal(false)}
        >
          <div
            className="w-full max-w-lg bg-surface rounded-2xl border border-line shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-lg font-bold text-ink-strong">Detail Kelas Diampu</h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Total {data?.total_kelas ?? 0} rombongan belajar ({data?.kelas_ajar?.length ?? 0} penugasan mapel)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowKelasModal(false)}
                className="rounded-lg px-2.5 py-1 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink-strong transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              {data?.kelas_ajar && data.kelas_ajar.length > 0 ? (
                data.kelas_ajar.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-app border border-line-subtle"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded bg-primary-soft text-primary-text border border-primary-border text-xs font-bold">
                          {item.nama_kelas}
                        </span>
                        <span className="text-[11px] font-mono text-ink-muted">{item.kode_mapel}</span>
                      </div>
                      <p className="text-sm font-semibold text-ink mt-1.5 truncate">{item.nama_mapel}</p>
                    </div>
                    <Link
                      href={`/guru/nilai?kelas_id=${item.kelas_id}&mapel_id=${item.mapel_id}`}
                      onClick={() => setShowKelasModal(false)}
                      className="shrink-0 px-3 py-1.5 rounded-lg bg-primary hover:bg-primary-hover text-on-primary text-xs font-bold transition"
                    >
                      Buka Nilai →
                    </Link>
                  </div>
                ))
              ) : (
                <p className="text-sm text-ink-muted text-center py-6">Belum ada kelas yang diampu.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Pilihan Kuis & Ujian */}
      {showEvaluasiModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/60 backdrop-blur-xs p-4"
          onClick={() => setShowEvaluasiModal(false)}
        >
          <div
            className="w-full max-w-md bg-surface rounded-2xl border border-line shadow-2xl p-6 space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div>
                <h3 className="text-lg font-bold text-ink-strong">Kuis & Ujian</h3>
                <p className="text-xs text-ink-muted mt-0.5">
                  Pilih modul evaluasi yang ingin Anda kelola
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowEvaluasiModal(false)}
                className="rounded-lg px-2.5 py-1 text-sm text-ink-muted hover:bg-surface-muted hover:text-ink-strong transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Link
                href="/guru/kuis"
                onClick={() => setShowEvaluasiModal(false)}
                className="group p-4 rounded-xl bg-app border border-line hover:border-primary/60 hover:-translate-y-0.5 transition flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">⏱️</span>
                  <span className="px-2 py-0.5 rounded-full bg-primary-soft text-primary-text border border-primary-border text-xs font-bold">
                    {data?.total_kuis ?? 0} Kuis
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-ink-strong">Kuis Harian</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">Kelola soal latihan & kuis harian</p>
                </div>
                <span className="text-xs font-semibold text-primary-text group-hover:translate-x-0.5 transition">
                  Buka Kuis →
                </span>
              </Link>

              <Link
                href="/guru/ujian"
                onClick={() => setShowEvaluasiModal(false)}
                className="group p-4 rounded-xl bg-app border border-line hover:border-warning/60 hover:-translate-y-0.5 transition flex flex-col justify-between gap-3"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">📝</span>
                  <span className="px-2 py-0.5 rounded-full bg-warning-soft text-warning border border-warning-border text-xs font-bold">
                    {data?.total_ujian ?? 0} Ujian
                  </span>
                </div>
                <div>
                  <p className="text-sm font-bold text-ink-strong">Ujian Semester</p>
                  <p className="text-[11px] text-ink-muted mt-0.5">Kelola CBT PTS / PAS / Ujian</p>
                </div>
                <span className="text-xs font-semibold text-warning group-hover:translate-x-0.5 transition">
                  Buka Ujian →
                </span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}


