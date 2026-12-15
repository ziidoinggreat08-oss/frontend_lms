"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import {
  Award,
  BookOpen,
  ClipboardList,
  Clock,
  GraduationCap,
  LineChart,
  Settings,
  ShieldCheck,
  Users,
} from "lucide-react";

export default function Home() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeRoleTab, setActiveRoleTab] = useState<"admin" | "guru" | "siswa" | "kurikulum" | "kepala_sekolah">("guru");
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const rolesData = {
    guru: {
      title: "Guru Pendidik",
      badge: "Pembelajaran & Evaluasi Digital",
      icon: GraduationCap,
      desc: "Unggah materi modul ajar digital, terbitkan tugas berbatas waktu, buat kuis formatif & ujian CBT dengan butir soal langsung, serta rekap nilai otomatis sesuai bobot akademik.",
      highlights: [
        "Materi Modul PDF & Tautan Web Eksternal",
        "Penugasan Siswa dengan Deadline Otomatis",
        "Kuis Harian & Ujian Semester Terpisah (CBT Online)",
        "Kalkulasi Nilai Akhir Otomatis (30% Tugas + 30% Kuis + 40% Ujian)",
      ],
      linkText: "Akses Portal Guru",
    },
    siswa: {
      title: "Siswa Peserta Didik",
      badge: "E-Learning Mandiri & Tugas",
      icon: Users,
      desc: "Ruang belajar mandiri bagi siswa untuk membaca materi modul, mengumpulkan berkas penugasan tepat waktu, serta mengikuti evaluasi kuis dan ujian secara daring tanpa kendala.",
      highlights: [
        "Login Fleksibel Menggunakan NIS, Username, atau Email",
        "Dasbor Pengingat Tenggat Waktu Tugas Terdekat",
        "Pengumpulan Berkas Tugas (PDF/Word/ZIP) Cepat",
        "Pengerjaan Kuis & Ujian Digital Berbatas Waktu",
      ],
      linkText: "Akses Portal Siswa",
    },
    admin: {
      title: "Administrator Sekolah",
      badge: "Master Data & Manajemen Akun",
      icon: Settings,
      desc: "Pengelolaan terpusat seluruh master data institusi sekolah: data siswa, data guru, tingkat kelas, konsentrasi jurusan, serta daftar mata pelajaran kurikulum.",
      highlights: [
        "CRUD Siswa, Guru, Kelas, Jurusan, & Mapel",
        "Penempatan Rombel Kelas & Konsentrasi Keahlian",
        "Dasbor Statistik Data Master Sekolah Real-time",
        "Keamanan Akun Terproteksi Bcrypt & Token JWT",
      ],
      linkText: "Akses Portal Admin",
    },
    kurikulum: {
      title: "Bidang Kurikulum",
      badge: "Monitoring & Mutu Akademik",
      icon: BookOpen,
      desc: "Pengawasan mutu pembelajaran sekolah: plotting alokasi guru pengampu ke kelas (guru_mengajar), penetapan wali kelas rombel, monitoring butir soal ujian, dan rekapitulasi nilai.",
      highlights: [
        "Plotting Alokasi Guru Pengampu Mapel & Rombel",
        "Penetapan & Pergantian Wali Kelas Terpadu",
        "Monitoring Materi, Tugas, & Pratinjau Butir Soal Ujian",
        "Rekapitulasi Rata-rata Nilai & Ketuntasan Belajar (KKM)",
      ],
      linkText: "Akses Portal Kurikulum",
    },
    kepala_sekolah: {
      title: "Kepala Sekolah",
      badge: "Eksekutif & Laporan Sekolah",
      icon: ShieldCheck,
      desc: "Tinjauan makro bagi pimpinan sekolah untuk memantau produktivitas belajar mengajar, kinerja pengajar, serta arsip ketercapaian target kurikulum dalam format siap cetak.",
      highlights: [
        "Executive Dashboard Statistik Kinerja Sekolah",
        "Analisis Grafik Rata-rata Mutu per Jurusan",
        "Pemantauan Keaktifan Pengajar Sekolah",
        "Arsip Laporan Akademik Resmi Siap Unduh/Cetak",
      ],
      linkText: "Akses Portal Pimpinan",
    },
  };

  const currentRole = rolesData[activeRoleTab];
  const CurrentRoleIcon = currentRole.icon;

  const faqs = [
    {
      q: "Bagaimana cara siswa login ke Edu Class?",
      a: "Siswa dapat login menggunakan salah satu dari 3 pilihan: Nomor Induk Siswa (NIS), Username, atau Email sekolah dengan password default 'admin123'.",
    },
    {
      q: "Mengapa fitur Kuis dan Ujian dipisahkan pada peran Guru?",
      a: "Kuis ditujukan untuk asesmen harian formatif berdurasi singkat per bab, sedangkan Ujian ditujukan untuk UTS/UAS terjadwal dengan bobot nilai yang lebih tinggi.",
    },
    {
      q: "Apa wewenang peran Kurikulum di Edu Class?",
      a: "Kurikulum bertugas memplot alokasi guru yang mengajar mapel di tiap kelas, menetapkan wali kelas, serta memonitor materi, tugas, dan butir soal ujian secara view-only.",
    },
    {
      q: "Apakah siswa dapat melihat nilai atau peringkat secara langsung?",
      a: "Tidak. Sesuai kebijakan sekolah, nilai siswa tidak ditampilkan mentah di portal siswa demi privasi dan etika evaluasi resmi raport oleh wali kelas.",
    },
  ];

  return (
    <main className="min-h-screen bg-app text-ink selection:bg-primary selection:text-on-primary">
      {/* ================= NAVBAR ================= */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          scrolled
            ? "bg-primary-deep/95 backdrop-blur-md shadow-md py-3 text-on-primary"
            : "bg-primary-deep py-4 text-on-primary"
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          {/* Logo */}
          <Link href="#beranda" className="flex items-center gap-3 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-on-primary/10 border border-on-primary/20 text-on-primary shadow-inner transition group-hover:scale-105 group-hover:bg-primary">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <span className="font-extrabold text-base tracking-wider text-on-primary flex items-center gap-1.5 leading-none">
                EDU CLASS
                <span className="h-1.5 w-1.5 rounded-full bg-success-bright animate-pulse"></span>
              </span>
              <p className="text-[9px] text-on-primary-muted uppercase tracking-widest font-medium mt-0.5">
                LMS Terpadu Sekolah
              </p>
            </div>
          </Link>

          {/* Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-xs font-semibold tracking-wide text-on-primary-muted">
            <a href="#beranda" className="hover:text-on-primary transition">Beranda</a>
            <a href="#fitur" className="hover:text-on-primary transition">Fitur Utama</a>
            <a href="#peran" className="hover:text-on-primary transition">Ekosistem Peran</a>
            <a href="#faq" className="hover:text-on-primary transition">FAQ</a>
            <a href="#kontak" className="hover:text-on-primary transition">Kontak</a>
          </nav>

          {/* CTA Button */}
          <div className="hidden sm:flex items-center gap-3">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary shadow-sm transition hover:bg-info active:scale-95 border border-on-primary/20"
            >
              <span>Masuk Portal</span>
              <span className="text-sm">→</span>
            </Link>
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden rounded-lg p-2 text-on-primary hover:bg-on-primary/10"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? "✕" : "☰"}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden bg-primary-navy border-t border-on-primary/10 px-6 py-4 space-y-3 text-xs">
            <a href="#beranda" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-ink-body">Beranda</a>
            <a href="#fitur" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-ink-body">Fitur Utama</a>
            <a href="#peran" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-ink-body">Ekosistem Peran</a>
            <a href="#faq" onClick={() => setMobileMenuOpen(false)} className="block py-1 text-ink-body">FAQ</a>
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center rounded-xl bg-primary py-2 text-xs font-bold text-on-primary mt-2"
            >
              Masuk Portal →
            </Link>
          </div>
        )}
      </header>

      {/* ================= HERO SECTION ================= */}
      <section id="beranda" className="relative pt-28 pb-16 md:pt-36 md:pb-20 overflow-hidden bg-gradient-to-b from-primary-deep via-primary-navy to-overlay text-on-primary">
        <div className="absolute top-20 left-1/4 h-80 w-80 rounded-full bg-info/15 blur-3xl pointer-events-none"></div>

        <div className="relative mx-auto max-w-7xl px-6">
          <div className="grid items-center gap-10 lg:grid-cols-12">
            {/* Left Hero Text */}
            <div className="lg:col-span-7 space-y-5 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 rounded-full border border-info/30 bg-info/10 px-3.5 py-1 text-xs font-semibold text-on-primary-muted backdrop-blur-md">
                <span className="flex h-2 w-2 rounded-full bg-success-bright animate-ping"></span>
                Learning Management System Sekolah Generasi Baru
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-[1.2]">
                Belajar, Mengajar, &amp; <br />
                <span className="bg-gradient-to-r from-primary-border via-info-border to-surface bg-clip-text text-transparent">
                  Kelola Akademik Sekolah
                </span>{" "}
                Secara Terpadu.
              </h1>

              <p className="mx-auto lg:mx-0 max-w-xl text-sm sm:text-base text-ink-body leading-relaxed font-normal">
                Platform e-learning cerdas yang menyatukan seluruh siklus sekolah: kelola data master oleh Admin, materi &amp; CBT oleh Guru, tugas oleh Siswa, serta penjaminan mutu oleh Kurikulum.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5">
                <Link
                  href="/login"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-xs sm:text-sm font-bold text-on-primary shadow-lg shadow-primary-soft-strong/50 transition duration-200 hover:bg-info hover:-translate-y-0.5 active:scale-95 border border-on-primary/20"
                >
                  <span>Mulai Masuk Portal</span>
                  <span>→</span>
                </Link>

                <a
                  href="#peran"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-xl border border-on-primary/20 bg-on-primary/5 px-5 py-3 text-xs sm:text-sm font-semibold text-on-primary backdrop-blur-sm transition duration-200 hover:bg-on-primary/10"
                >
                  <span>Lihat Ekosistem Peran</span>
                  <span>↓</span>
                </a>
              </div>
            </div>

            {/* Right Hero Live Interactive Mockup Card */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="w-full max-w-md rounded-2xl border border-on-primary/15 bg-overlay/80 p-5 shadow-2xl backdrop-blur-xl space-y-4 text-left">
                <div className="flex items-center justify-between border-b border-on-primary/10 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="h-2.5 w-2.5 rounded-full bg-danger/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-warning-bright/80"></div>
                    <div className="h-2.5 w-2.5 rounded-full bg-success-bright/80"></div>
                    <span className="ml-2 font-mono text-[10px] text-ink-subtle">edu-class-system</span>
                  </div>
                  <span className="rounded-full bg-success-bright/20 px-2 py-0.5 text-[9px] font-bold text-success-bright">
                    SISTEM AKTIF
                  </span>
                </div>

                <div className="rounded-xl bg-gradient-to-r from-primary/70 to-primary-soft-strong/50 p-3.5 border border-info/20">
                  <p className="text-[10px] font-semibold text-on-primary-muted">Edu Class Portal</p>
                  <h4 className="text-xs font-bold text-on-primary mt-0.5">Satu Gerbang Login untuk Seluruh Warga Sekolah</h4>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div className="rounded-xl bg-on-primary/5 border border-on-primary/10 p-3">
                    <span className="text-ink-subtle text-[9px] font-semibold uppercase">Siswa Terdaftar</span>
                    <p className="text-lg font-black text-on-primary mt-0.5">500+ Siswa</p>
                    <span className="text-[9px] text-success-bright">● 100% Rombel Lengkap</span>
                  </div>
                  <div className="rounded-xl bg-on-primary/5 border border-on-primary/10 p-3">
                    <span className="text-ink-subtle text-[9px] font-semibold uppercase">Pendidik Guru</span>
                    <p className="text-lg font-black text-on-primary mt-0.5">35 Guru</p>
                    <span className="text-[9px] text-on-primary-muted">● Terplotting Kurikulum</span>
                  </div>
                </div>

                <div className="rounded-xl border border-on-primary/10 bg-on-primary/5 p-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-ink-body flex items-center gap-1.5 text-[11px]">
                      <span>⏱️</span> Kuis &amp; Ujian Online (CBT)
                    </span>
                    <span className="text-[10px] text-warning-border font-semibold">Tersinkron Otomatis</span>
                  </div>
                  <p className="text-[10px] text-ink-subtle">Mendukung butir soal pilihan ganda &amp; penilaian bobot instan.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= STATISTIK INTI BAR ================= */}
      <section className="relative -mt-7 z-20 mx-auto max-w-5xl px-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 rounded-2xl border border-line bg-surface p-4 shadow-lg text-center">
          <div className="p-2 border-r border-line-subtle">
            <span className="text-2xl font-black text-primary-text">5 Role</span>
            <p className="text-[11px] font-bold text-ink-body mt-0.5">Akses Terstruktur</p>
          </div>
          <div className="p-2 sm:border-r border-line-subtle">
            <span className="text-2xl font-black text-success-bright">100%</span>
            <p className="text-[11px] font-bold text-ink-body mt-0.5">Paperless &amp; Modul Digital</p>
          </div>
          <div className="p-2 border-r border-line-subtle">
            <span className="text-2xl font-black text-accent-indigo">CBT Digital</span>
            <p className="text-[11px] font-bold text-ink-body mt-0.5">Kuis &amp; Ujian Terpisah</p>
          </div>
          <div className="p-2">
            <span className="text-2xl font-black text-warning-bright">Real-Time</span>
            <p className="text-[11px] font-bold text-ink-body mt-0.5">Kalkulasi Nilai Otomatis</p>
          </div>
        </div>
      </section>

      {/* ================= FITUR UNGGULAN INTI ================= */}
      <section id="fitur" className="py-16 mx-auto max-w-6xl px-6">
        <div className="text-center max-w-2xl mx-auto space-y-2">
          <span className="rounded-full bg-primary-soft px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-primary-text">
            Fitur Utama Edu Class
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-strong tracking-tight">
            Dirancang Rinci untuk Kebutuhan Sekolah Nyata
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Semua yang dibutuhkan untuk kegiatan pembelajaran digital dan administrasi kurikulum sekolah:
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[
              {
                icon: BookOpen,
                title: "Materi & Modul Digital",
                desc: "Unggah modul ajar PDF, dokumen, dan tautan referensi terfilter per rombel & mapel.",
              },
              {
                icon: ClipboardList,
                title: "Penugasan & Batas Waktu",
                desc: "Pengumpulan tugas siswa secara digital dengan deadline otomatis dan counter pengumpulan.",
              },
              {
                icon: Clock,
                title: "Kuis Harian Terpisah",
                desc: "Evaluasi harian cepat berdurasi menit dengan pembuatan butir pertanyaan & kunci jawaban.",
              },
              {
                icon: Award,
                title: "Ujian Semester (PTS/PAS)",
                desc: "Pelaksanaan ujian formal terjadwal khusus tanpa tercampur kuis harian, berbobot nilai resmi.",
              },
              {
                icon: LineChart,
                title: "Kalkulasi Nilai Otomatis",
                desc: "Perhitungan bobot 30% tugas + 30% kuis + 40% ujian dan predikat A/B/C/D tanpa hitung manual.",
              },
              {
                icon: Users,
                title: "Plotting Guru Mengajar",
                desc: "Alokasi penugasan pendidik ke kelas dan mata pelajaran serta penetapan wali kelas oleh Kurikulum.",
              },
            ].map((f, i) => {
              const FeatureIcon = f.icon;
              return (
                <div
                  key={i}
                  className="rounded-2xl border border-line bg-surface p-5 shadow-xs transition duration-200 hover:-translate-y-1 hover:shadow-md hover:border-line-strong group"
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-soft text-primary-text transition group-hover:bg-primary group-hover:text-on-primary group-hover:scale-105">
                    <FeatureIcon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3.5 text-sm font-bold text-ink group-hover:text-primary-text transition">
                    {f.title}
                  </h3>
                  <p className="mt-1 text-xs text-ink-muted leading-relaxed">
                    {f.desc}
                  </p>
                </div>
              );
            })}
        </div>
      </section>

      {/* ================= EKOSISTEM PERAN INTERAKTIF ================= */}
      <section id="peran" className="py-16 bg-surface-muted/70 border-y border-line">
        <div className="mx-auto max-w-5xl px-6">
          <div className="text-center max-w-xl mx-auto space-y-2">
            <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-primary-text">
              Ekosistem 5 Peran
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-strong tracking-tight">
              Satu Sistem, Dasbor Khusus Tiap Peran
            </h2>
            <p className="text-xs sm:text-sm text-ink-secondary">
              Klik tab peran di bawah untuk melihat wewenang dan alur kerja masing-masing pengguna:
            </p>
          </div>

          {/* Interactive Role Tabs */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
            {[
              { id: "guru", label: "Guru", icon: GraduationCap },
              { id: "siswa", label: "Siswa", icon: Users },
              { id: "admin", label: "Admin", icon: Settings },
              { id: "kurikulum", label: "Kurikulum", icon: BookOpen },
              { id: "kepala_sekolah", label: "Kepsek", icon: ShieldCheck },
            ].map((tab) => {
              const TabIcon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveRoleTab(tab.id as any)}
                  className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold transition duration-200 cursor-pointer ${
                    activeRoleTab === tab.id
                      ? "bg-primary text-on-primary shadow-sm scale-105"
                      : "bg-surface text-ink-secondary hover:bg-app border border-line hover:border-line-strong"
                  }`}
                >
                  <TabIcon className="h-3.5 w-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Role Content Card */}
          <div className="mt-6 rounded-2xl border border-line-strong bg-surface p-6 sm:p-8 shadow-sm">
            <div className="grid items-center gap-6 md:grid-cols-12">
              <div className="md:col-span-7 space-y-3">
                <div className="inline-flex items-center gap-1.5 rounded-lg bg-primary-soft px-2.5 py-1 text-[11px] font-bold text-primary-text">
                  <CurrentRoleIcon className="h-3.5 w-3.5" />
                  <span>{currentRole.badge}</span>
                </div>
                <h3 className="text-xl sm:text-2xl font-extrabold text-ink-strong">
                  {currentRole.title}
                </h3>
                <p className="text-xs sm:text-sm text-ink-secondary leading-relaxed">
                  {currentRole.desc}
                </p>

                <div className="pt-2">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-on-primary shadow-sm transition hover:bg-primary-hover"
                  >
                    <span>{currentRole.linkText}</span>
                    <span>→</span>
                  </Link>
                </div>
              </div>

              {/* Highlights Checklist */}
              <div className="md:col-span-5 bg-app rounded-xl p-5 border border-line-subtle space-y-2.5">
                <h4 className="text-[10px] font-bold uppercase tracking-wider text-ink-subtle mb-1">
                  Fitur Unggulan:
                </h4>
                {currentRole.highlights.map((h, i) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-ink-body">
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-success-soft-strong text-[10px] font-bold text-success mt-0.5">
                      ✓
                    </span>
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ================= FAQ ACCORDION ================= */}
      <section id="faq" className="py-16 mx-auto max-w-4xl px-6">
        <div className="text-center space-y-2">
          <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-primary-text">
            Tanya Jawab
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-ink-strong tracking-tight">
            Pertanyaan yang Sering Diajukan
          </h2>
          <p className="text-xs sm:text-sm text-ink-secondary">
            Informasi ringkas seputar penggunaan platform Edu Class:
          </p>
        </div>

        <div className="mt-8 space-y-2.5">
          {faqs.map((faq, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-line bg-surface overflow-hidden shadow-2xs transition"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                className="w-full flex items-center justify-between p-4 text-left text-xs sm:text-sm font-bold text-ink hover:text-primary-text transition"
              >
                <span>{faq.q}</span>
                <span className="text-sm font-mono shrink-0 ml-3">
                  {activeFaq === idx ? "−" : "+"}
                </span>
              </button>
              {activeFaq === idx && (
                <div className="px-4 pb-4 pt-0 text-xs sm:text-sm text-ink-secondary leading-relaxed border-t border-line-subtle">
                  {faq.a}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* ================= COMPACT CTA ================= */}
      <section className="py-12 mx-auto max-w-5xl px-6">
        <div className="rounded-2xl bg-gradient-to-r from-primary via-primary-hover to-primary-deep p-8 text-on-primary text-center shadow-lg">
          <h2 className="text-2xl sm:text-3xl font-black tracking-tight">
            Siap Memulai Pembelajaran Modern?
          </h2>
          <p className="text-xs sm:text-sm text-on-primary-muted max-w-lg mx-auto mt-2 leading-relaxed">
            Masuk dengan akun sekolah Anda dan nikmati kemudahan belajar, mengajar, serta pengawasan akademik dalam satu portal.
          </p>
          <div className="mt-5">
            <Link
              href="/login"
              className="inline-block rounded-xl bg-surface px-6 py-2.5 text-xs font-bold text-primary-text shadow-md transition hover:bg-primary-soft active:scale-95"
            >
              Masuk ke Akun Anda →
            </Link>
          </div>
        </div>
      </section>

      {/* ================= FOOTER PROPORSI RAPI ================= */}
      <footer id="kontak" className="bg-primary-navy text-on-primary pt-12 pb-8 border-t border-on-primary/10 text-xs">
        <div className="mx-auto max-w-6xl px-6 grid gap-8 md:grid-cols-3">
          <div className="space-y-2.5">
            <div className="flex items-center gap-2">
              <GraduationCap className="h-4 w-4 text-primary-text" />
              <span className="font-extrabold text-sm tracking-wider text-on-primary">EDU CLASS</span>
            </div>
            <p className="text-ink-body leading-relaxed text-[11px]">
              Platform e-learning dan manajemen akademik modern sekolah untuk mendukung pembelajaran efektif, terstruktur, dan paperless.
            </p>
          </div>

          <div className="space-y-2">
            <h3 className="font-bold uppercase tracking-wider text-on-primary-muted text-[11px]">
              Gerbang Peran Pengguna
            </h3>
            <div className="flex flex-wrap gap-2 text-[11px] text-ink-body">
              <Link href="/login" className="hover:text-on-primary">Admin</Link> •
              <Link href="/login" className="hover:text-on-primary">Guru</Link> •
              <Link href="/login" className="hover:text-on-primary">Siswa</Link> •
              <Link href="/login" className="hover:text-on-primary">Kurikulum</Link> •
              <Link href="/login" className="hover:text-on-primary">Kepala Sekolah</Link>
            </div>
          </div>

          <div className="space-y-1.5 text-[11px] text-ink-body leading-relaxed">
            <h3 className="font-bold uppercase tracking-wider text-on-primary-muted">
              Sekolah &amp; Kontak
            </h3>
            <p><strong>SMK Citra Negara</strong> — Jl. Tanah Baru II, Kemiri Jaya No. 99, Beji, Depok</p>
            <p>📧 info@citranegara.sch.id • 📞 (+62) 812-3456-7890</p>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-6 mt-8 pt-4 border-t border-on-primary/10 text-center text-[10px] text-ink-subtle">
          © 2026 Edu Class — Learning Management System. All Rights Reserved.
        </div>
      </footer>
    </main>
  );
}
