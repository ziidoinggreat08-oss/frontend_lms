"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { BookOpen, Clock, GraduationCap, Info, ShieldCheck } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [resetNotice, setResetNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/api/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      let data: any = null;
      try {
        data = await response.json();
      } catch (e) {}

      if (!response.ok) {
        throw new Error(data?.message || "Gagal login, periksa kembali Email/Username/NIS dan password Anda");
      }

      // Login berhasil, simpan token & role
      localStorage.setItem("token", data.token);
      localStorage.setItem("role", data.role);
      localStorage.setItem("user", JSON.stringify(data.user));

      // Redirect berdasarkan role
      switch (data.role) {
        case "admin":
          router.push("/admin/dashboard");
          break;
        case "guru":
          router.push("/guru/dashboard");
          break;
        case "siswa":
          router.push("/siswa/dashboard");
          break;
        case "kurikulum":
          router.push("/kurikulum/dashboard");
          break;
        case "kepala_sekolah":
          router.push("/kepala-sekolah/dashboard");
          break;
        default:
          router.push("/dashboard");
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-app text-ink flex flex-col justify-between selection:bg-on-primary-muted selection:text-primary-text">

      {/* ================= TOP NAV BAR ================= */}
      <header className="w-full bg-surface/80 backdrop-blur-md border-b border-line sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-sm group-hover:scale-105 transition-transform">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-base tracking-tight text-ink-strong block leading-tight">
                EDU CLASS
              </span>
              <span className="text-[10px] text-ink-muted font-medium block">
                Learning Management System
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink-secondary hover:text-primary-text px-3.5 py-2 rounded-xl hover:bg-surface-muted transition"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
            Kembali ke Beranda
          </Link>
        </div>
      </header>

      {/* ================= MAIN CONTENT ================= */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-6 lg:p-8">
        <div className="w-full max-w-5xl bg-surface rounded-3xl border border-line/80 shadow-xl shadow-line/50 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[580px]">

          {/* ================= LEFT SIDE (BRAND & VALUE) ================= */}
          <div className="lg:col-span-5 bg-gradient-to-br from-primary-deep via-primary-navy to-primary-navy p-8 lg:p-10 text-on-primary flex flex-col justify-between relative overflow-hidden">
            {/* Background decorative circles */}
            <div className="absolute -top-12 -right-12 w-48 h-48 rounded-full bg-info/10 blur-2xl pointer-events-none" />
            <div className="absolute -bottom-12 -left-12 w-48 h-48 rounded-full bg-primary/20 blur-2xl pointer-events-none" />

            <div className="relative z-10">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-on-primary/10 backdrop-blur-md border border-on-primary/15 text-[11px] font-semibold text-on-primary-muted mb-6">
                <span className="w-2 h-2 rounded-full bg-success-bright animate-pulse"></span>
                Portal Terpadu Sekolah Digital
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-on-primary leading-tight">
                Mulai Pembelajaran <br />
                <span className="text-info">Efektif & Terstruktur</span>
              </h1>

              <p className="mt-3 text-xs leading-relaxed text-ink-body">
                Akses materi, kerjakan tugas, pantau kuis & ujian harian, serta rekapitulasi nilai dalam satu ekosistem e-learning terpadu.
              </p>

              {/* Feature Points */}
              <div className="mt-8 space-y-4">
                <div className="flex items-start gap-3 p-3 rounded-2xl bg-on-primary/5 border border-on-primary/10 backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-xl bg-info/20 text-on-primary-muted flex items-center justify-center shrink-0 mt-0.5">
                    <BookOpen className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-on-primary">Materi & Penugasan Lengkap</h3>
                    <p className="text-[11px] text-ink-body leading-snug mt-0.5">
                      Modul PDF, lampiran eksternal, dan deadline tugas otomatis.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-on-primary/5 border border-on-primary/10 backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-xl bg-accent-indigo/20 text-accent-indigo-border flex items-center justify-center shrink-0 mt-0.5">
                    <Clock className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-on-primary">Kuis & CBT Ujian Mandiri</h3>
                    <p className="text-[11px] text-ink-body leading-snug mt-0.5">
                      Sistem asesmen formatif kuis & sumatif ujian dengan timer langsung.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 rounded-2xl bg-on-primary/5 border border-on-primary/10 backdrop-blur-sm">
                  <div className="w-8 h-8 rounded-xl bg-success-bright/20 text-success-border flex items-center justify-center shrink-0 mt-0.5">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-on-primary">Multi-Role Terproteksi</h3>
                    <p className="text-[11px] text-ink-body leading-snug mt-0.5">
                      Hak akses terpisah untuk Siswa, Guru, Admin, Kurikulum & Pimpinan.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Bottom mini badge */}
            <div className="mt-8 pt-6 border-t border-on-primary/10 flex items-center justify-between text-[11px] text-ink-muted relative z-10">
              <span>SMK Citra Negara</span>
              <span className="font-medium text-ink-body">Tahun Ajaran 2026/2027</span>
            </div>
          </div>

          {/* ================= RIGHT SIDE (LOGIN FORM) ================= */}
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center bg-surface">
            <div className="max-w-md w-full mx-auto">
              
              <div className="mb-8">
                <h2 className="text-2xl font-extrabold text-ink-strong tracking-tight">
                  Selamat Datang! 👋
                </h2>
                <p className="text-xs text-ink-muted mt-1.5 font-medium leading-relaxed">
                  Masukkan NIS / Username / Email serta kata sandi Anda untuk melanjutkan ke dasbor akun.
                </p>
              </div>

              {/* Error Message Box */}
              {error && (
                <div className="mb-6 p-4 rounded-2xl bg-danger-soft border border-accent-rose-border text-danger-strong text-xs flex items-start gap-3 animate-in fade-in duration-200">
                  <div className="w-6 h-6 rounded-full bg-accent-rose-soft text-danger flex items-center justify-center font-bold shrink-0 mt-0.5">
                    ⚠️
                  </div>
                  <div className="space-y-1">
                    <p className="font-semibold text-danger-strong">Kendala Masuk Akun</p>
                    <p className="leading-relaxed text-accent-rose">{error}</p>
                    {error.includes("Laragon") && (
                      <p className="mt-1 text-[11px] bg-accent-rose-soft/70 p-2 rounded-lg text-danger-strong font-medium">
                        👉 Solusi: Buka aplikasi Laragon di komputer Anda, lalu klik tombol <b>&quot;Start All&quot;</b> agar database MySQL aktif.
                      </p>
                    )}
                  </div>
                </div>
              )}

              {/* Form */}
              <form onSubmit={handleLogin} className="space-y-5">
                <div>
                  <label className="block text-xs font-bold text-ink-body mb-1.5">
                    Email, Username, atau NIS Siswa <span className="text-danger">*</span>
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-subtle">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <input
                      type="text"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Contoh: 10245678 / ahmad_siswa / guru@sekolah.sch.id"
                      required
                      className="w-full pl-10 pr-4 py-3 bg-app border border-line rounded-xl text-xs text-ink placeholder:text-ink-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-4 focus:ring-on-primary-muted transition shadow-sm"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-ink-body">
                      Kata Sandi <span className="text-danger">*</span>
                    </label>
                    <span className="text-[11px] text-ink-subtle">Default: admin123</span>
                  </div>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-subtle">
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Masukkan kata sandi akun Anda"
                      required
                      className="w-full pl-10 pr-11 py-3 bg-app border border-line rounded-xl text-xs text-ink placeholder:text-ink-subtle focus:bg-surface focus:outline-none focus:border-primary focus:ring-4 focus:ring-on-primary-muted transition shadow-sm"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-subtle hover:text-ink-secondary transition"
                      aria-label="Tampilkan password"
                    >
                      {showPassword ? (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
                        </svg>
                      ) : (
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <label className="flex items-center gap-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      id="remember"
                      className="w-4 h-4 rounded border-line-strong text-primary-text focus:ring-primary accent-primary cursor-pointer"
                    />
                    <span className="text-ink-secondary font-medium">Ingat saya di perangkat ini</span>
                  </label>

                  <button
                    type="button"
                    onClick={() =>
                      setResetNotice(
                        "Silakan hubungi staf administrator atau tim kurikulum sekolah untuk mereset kata sandi akun Anda."
                      )
                    }
                    className="font-semibold text-primary-text hover:underline cursor-pointer"
                  >
                    Lupa Password?
                  </button>
                </div>

                {resetNotice && (
                  <div className="flex items-start gap-2.5 rounded-xl border border-info-border bg-info-soft p-3 text-[11px] text-ink-body">
                    <Info className="h-4 w-4 shrink-0 text-primary-text mt-0.5" />
                    <span>{resetNotice}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isLoading}
                  className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold text-on-primary transition-all shadow-md shadow-primary-soft-strong/15 flex items-center justify-center gap-2 ${
                    isLoading
                      ? "bg-ink-subtle cursor-not-allowed"
                      : "bg-primary hover:bg-primary-active active:scale-[0.99]"
                  }`}
                >
                  {isLoading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-on-primary" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Memverifikasi Akun...
                    </>
                  ) : (
                    <>
                      <span>Masuk ke Portal</span>
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
                      </svg>
                    </>
                  )}
                </button>
              </form>

              {/* Roles quick guide */}
              <div className="mt-8 pt-6 border-t border-line-subtle">
                <p className="text-[11px] font-semibold text-ink-muted mb-2.5 text-center">
                  Panduan Kredensial Akses Peran:
                </p>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px]">
                  <div className="p-2 rounded-xl bg-app border border-line-subtle">
                    <p className="font-bold text-ink-body">Siswa</p>
                    <p className="text-ink-muted">NIS / Username</p>
                  </div>
                  <div className="p-2 rounded-xl bg-app border border-line-subtle">
                    <p className="font-bold text-ink-body">Guru</p>
                    <p className="text-ink-muted">Email / Username</p>
                  </div>
                  <div className="p-2 rounded-xl bg-app border border-line-subtle">
                    <p className="font-bold text-ink-body">Admin</p>
                    <p className="text-ink-muted">admin / Email</p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>

      {/* ================= FOOTER ================= */}
      <footer className="w-full bg-primary-navy text-on-primary py-6 border-t border-ink">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ink-subtle">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-primary-text" />
            <span className="font-bold text-on-primary tracking-wide">EDU CLASS</span>
            <span>— Sistem Pembelajaran Terpadu SMK Citra Negara</span>
          </div>
          <div>
            &copy; 2026 Edu Class. Hak Cipta Dilindungi.
          </div>
        </div>
      </footer>

    </main>
  );
}
