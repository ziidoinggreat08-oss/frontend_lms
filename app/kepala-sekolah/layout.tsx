"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BookOpen,
  Building2,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LineChart,
  LogOut,
  Menu,
  Printer,
  ShieldCheck,
  User,
  Users,
} from "lucide-react";

export default function KepalaSekolahLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const userData = localStorage.getItem("user");

    if (!token || (role !== "kepala_sekolah" && role !== "admin")) {
      router.push("/login");
      return;
    }

    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        setUser({ username: "kepala_sekolah", role: "kepala_sekolah" });
      }
    } else {
      setUser({ username: "kepala_sekolah", role: "kepala_sekolah" });
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center bg-app text-ink-muted text-sm">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin"></div>
          <p className="font-medium text-xs">Memuat Portal Kepala Sekolah...</p>
        </div>
      </div>
    );
  }

  const isActive = (path: string) =>
    pathname === path || (path !== "/kepala-sekolah/dashboard" && pathname.startsWith(path));

  const navItemClass = (active: boolean) =>
    `flex items-center gap-3 w-full text-left px-3.5 py-2.5 rounded-xl text-[13px] font-medium transition ${
      active
        ? "bg-primary text-on-primary shadow-sm font-semibold"
        : "text-ink-body hover:bg-surface-muted hover:text-ink-strong"
    }`;

  const navLinks = [
    { href: "/kepala-sekolah/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/kepala-sekolah/siswa", label: "Data Siswa", icon: Users },
    { href: "/kepala-sekolah/guru", label: "Data Guru", icon: GraduationCap },
    { href: "/kepala-sekolah/kelas-jurusan", label: "Data Kelas & Jurusan", icon: Building2 },
    { href: "/kepala-sekolah/mata-pelajaran", label: "Data Mata Pelajaran", icon: BookOpen },
    { href: "/kepala-sekolah/monitoring", label: "Monitoring Akademik", icon: LineChart },
    { href: "/kepala-sekolah/laporan", label: "Laporan Sekolah", icon: FileText },
    { href: "/kepala-sekolah/profil", label: "Profil Akun", icon: User },
  ];

  const currentTitle =
    navLinks.find((item) => isActive(item.href))?.label || "Portal Pimpinan";

  return (
    <div className="flex h-screen overflow-hidden bg-app">
      {/* ================= SIDEBAR ================= */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 bg-surface border-r border-line shadow-sm flex flex-col transition-transform duration-200 lg:static lg:translate-x-0 ${
        mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
      }`}>
        {/* Brand */}
        <div className="flex h-16 items-center px-6 border-b border-line-subtle gap-3">
          <div className="w-8 h-8 rounded-xl bg-primary flex items-center justify-center text-on-primary shadow-xs">
            <GraduationCap className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-base font-bold text-ink-strong tracking-wide leading-none truncate">
              EDU CLASS
            </h1>
            <p className="text-[10px] text-ink-muted font-medium mt-1 truncate">
              Portal Kepala Sekolah
            </p>
          </div>
        </div>

        {/* Navigation list */}
        <div className="p-4 flex-1 overflow-y-auto custom-scrollbar space-y-5">
          <div>
            <h3 className="text-ink-subtle text-[10px] font-bold uppercase tracking-wider mb-2.5 px-3">
              Menu Eksekutif
            </h3>
            <div className="space-y-1">
              {navLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={navItemClass(isActive(link.href))}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span className="truncate">{link.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Read-Only Notice Badge */}
          <div className="rounded-2xl border border-on-primary-muted bg-primary-soft/70 p-3.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-primary-text">
              <ShieldCheck className="h-4 w-4 shrink-0" />
              <span>Hak Akses Read-Only</span>
            </div>
            <p className="text-[11px] text-ink-secondary mt-1 leading-relaxed">
              Kepala Sekolah memiliki wewenang pengawasan makro, statistik, dan laporan tanpa manipulasi data.
            </p>
          </div>
        </div>

        {/* User Card & Logout */}
        <div className="p-3 border-t border-line-subtle bg-app/50">
          <div className="flex items-center gap-3 p-2 rounded-xl bg-surface border border-line/70 shadow-2xs mb-2">
            <div className="w-9 h-9 rounded-xl bg-primary-deep text-primary-text flex items-center justify-center shrink-0">
              <User className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-bold text-ink truncate">
                Drs. H. Mulyadi, M.M.
              </p>
              <p className="text-[10px] text-ink-muted truncate font-medium">
                Kepala Sekolah
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-semibold text-danger hover:text-accent-rose hover:bg-danger-soft rounded-xl transition cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
            Keluar Akun
          </button>
        </div>
      </aside>

      {/* Backdrop for mobile */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-overlay/70 lg:hidden backdrop-blur-xs"
        />
      )}

      {/* ================= MAIN CONTENT ================= */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar */}
        <header className="h-16 bg-surface border-b border-line flex items-center justify-between px-4 sm:px-6 z-10 shrink-0">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden p-2 rounded-xl text-ink-muted hover:bg-surface-muted cursor-pointer"
              aria-label="Toggle Menu"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <h2 className="text-base font-bold text-ink leading-tight">
                {currentTitle}
              </h2>
              <p className="text-[11px] text-ink-subtle hidden sm:block">
                Sistem Informasi Manajemen Sekolah &bull; SMK Citra Negara
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Semester pill */}
            <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-surface-muted border border-line text-xs font-semibold text-ink-body">
              <span className="w-2 h-2 rounded-full bg-success-bright animate-pulse"></span>
              TA 2025/2026 (Ganjil)
            </div>

            {/* Quick date */}
            <div className="text-right hidden md:block">
              <p className="text-xs font-bold text-ink-body">Tahun Ajaran Aktif</p>
              <p className="text-[10px] text-ink-subtle">Semester Ganjil</p>
            </div>

            {/* Print action shortcut */}
            <Link
              href="/kepala-sekolah/laporan"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary-text bg-primary-soft hover:bg-primary-soft-strong px-3 py-1.5 rounded-xl transition"
            >
              <Printer className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Cetak Laporan</span>
            </Link>
          </div>
        </header>

        {/* Content Body */}
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* ================= LOGOUT MODAL ================= */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay/75 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-surface rounded-3xl border border-line-strong max-w-sm w-full p-6 shadow-2xl">
            <div className="w-12 h-12 rounded-2xl bg-danger-soft text-danger border border-danger-border flex items-center justify-center mx-auto mb-4">
              <LogOut className="h-5 w-5" />
            </div>
            <h3 className="text-base font-bold text-ink text-center">
              Konfirmasi Keluar
            </h3>
            <p className="text-xs text-ink-muted text-center mt-2 leading-relaxed">
              Apakah Anda yakin ingin keluar dari sesi Portal Kepala Sekolah?
            </p>
            <div className="mt-6 flex items-center gap-3">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-ink-secondary hover:bg-surface-muted rounded-xl transition"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-on-primary bg-danger hover:bg-accent-rose rounded-xl transition shadow-sm"
              >
                Ya, Keluar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
