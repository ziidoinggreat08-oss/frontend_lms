"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Award,
  BookOpen,
  ClipboardList,
  Clock,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
} from "lucide-react";

export default function GuruLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const userData = localStorage.getItem("user");

    if (!token || role !== "guru") {
      router.push("/login");
      return;
    }

    if (userData) {
      setUser(JSON.parse(userData));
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
      <div className="flex h-screen items-center justify-center text-ink-muted text-sm">
        Memuat portal guru...
      </div>
    );
  }

  const isActive = (path: string) =>
    pathname === path || (path !== "/guru/dashboard" && pathname.startsWith(path));

  const navItemClass = (active: boolean) =>
    `flex items-center gap-3 w-full text-left px-3.5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition duration-150 ${
      active
        ? "bg-primary text-on-primary shadow-sm"
        : "text-ink-body hover:bg-surface-muted hover:text-ink-strong"
    }`;

  const getPageTitle = () => {
    if (pathname === "/guru/dashboard") return "Dashboard Guru";
    if (pathname.startsWith("/guru/materi")) return "Materi Pembelajaran";
    if (pathname.startsWith("/guru/tugas")) return "Penugasan Siswa";
    if (pathname.startsWith("/guru/kuis")) return "Kuis Harian Digital";
    if (pathname.startsWith("/guru/ujian")) return "Ujian Semester (PTS/PAS)";
    if (pathname.startsWith("/guru/nilai")) return "Rekap Nilai Siswa";
    if (pathname.startsWith("/guru/profil")) return "Profil Pendidik";
    return "Portal Guru";
  };

  return (
    <div className="flex h-screen overflow-hidden bg-app text-ink">
      {/* Sidebar Guru */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-[260px] bg-surface border-r border-line shadow-xs flex flex-col shrink-0 transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-16 items-center px-6 border-b border-line-subtle gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-on-primary shadow-xs">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-base font-extrabold text-primary-text tracking-wider leading-none">EDU CLASS</h1>
            <p className="text-[10px] text-ink-subtle font-medium mt-0.5">Portal Guru Pengajar</p>
          </div>
        </div>

        <div className="p-4 flex-1 overflow-y-auto custom-scrollbar space-y-5">
          {/* Dashboard */}
          <div>
            <Link
              href="/guru/dashboard"
              onClick={() => setMobileMenuOpen(false)}
              className={navItemClass(isActive("/guru/dashboard"))}
            >
              <LayoutDashboard className="h-4 w-4 shrink-0" />
              <span>Dashboard</span>
            </Link>
          </div>

          {/* Menu Pembelajaran */}
          <div>
            <h3 className="text-ink-subtle text-[10px] font-bold uppercase tracking-wider mb-2 px-3">
              Kegiatan Belajar
            </h3>
            <div className="space-y-1">
              <Link
                href="/guru/materi"
                onClick={() => setMobileMenuOpen(false)}
                className={navItemClass(isActive("/guru/materi"))}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>Materi Belajar</span>
              </Link>
              <Link
                href="/guru/tugas"
                onClick={() => setMobileMenuOpen(false)}
                className={navItemClass(isActive("/guru/tugas"))}
              >
                <ClipboardList className="h-4 w-4 shrink-0" />
                <span>Tugas Siswa</span>
              </Link>
              <Link
                href="/guru/kuis"
                onClick={() => setMobileMenuOpen(false)}
                className={navItemClass(isActive("/guru/kuis"))}
              >
                <Clock className="h-4 w-4 shrink-0" />
                <span>Kuis Harian</span>
              </Link>
              <Link
                href="/guru/ujian"
                onClick={() => setMobileMenuOpen(false)}
                className={navItemClass(isActive("/guru/ujian"))}
              >
                <FileText className="h-4 w-4 shrink-0" />
                <span>Ujian Semester</span>
              </Link>
            </div>
          </div>

          {/* Menu Penilaian */}
          <div>
            <h3 className="text-ink-subtle text-[10px] font-bold uppercase tracking-wider mb-2 px-3">
              Evaluasi &amp; Nilai
            </h3>
            <div className="space-y-1">
              <Link
                href="/guru/nilai"
                onClick={() => setMobileMenuOpen(false)}
                className={navItemClass(isActive("/guru/nilai"))}
              >
                <Award className="h-4 w-4 shrink-0" />
                <span>Rekap Nilai Siswa</span>
              </Link>
            </div>
          </div>

          {/* Akun Pendidik */}
          <div>
            <h3 className="text-ink-subtle text-[10px] font-bold uppercase tracking-wider mb-2 px-3">
              Akun Saya
            </h3>
            <div className="space-y-1">
              <Link
                href="/guru/profil"
                onClick={() => setMobileMenuOpen(false)}
                className={navItemClass(isActive("/guru/profil"))}
              >
                <User className="h-4 w-4 shrink-0" />
                <span>Profil Pendidik</span>
              </Link>
            </div>
          </div>
        </div>

        {/* User Card & Logout */}
        <div className="border-t border-line-subtle p-4 bg-app/70 mt-auto shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center font-bold text-xs text-on-primary shrink-0 shadow-xs">
              {user.username?.charAt(0).toUpperCase() || "G"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-ink truncate">{user.username}</p>
              <p className="text-[10px] text-ink-subtle capitalize">{user.role || "Guru Pengajar"}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 rounded-xl border border-danger-border bg-surface px-3 py-1.5 text-xs font-semibold text-danger hover:bg-danger-soft transition cursor-pointer"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Logout Keluar</span>
          </button>
        </div>
      </aside>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-overlay/70 backdrop-blur-xs lg:hidden"
        />
      )}

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0 overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-line bg-surface/95 px-4 sm:px-8 shadow-xs shrink-0 backdrop-blur-md">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle Menu"
              className="lg:hidden rounded-xl p-2 text-ink-muted hover:bg-surface-muted hover:text-ink-strong transition cursor-pointer"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-widest text-ink-subtle">Edu Class / Guru</p>
              <h2 className="text-base font-bold text-primary-text capitalize leading-tight">
                {getPageTitle()}
              </h2>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-xs text-ink-secondary bg-surface-muted px-3 py-1.5 rounded-full font-medium">
            <span className="w-2 h-2 rounded-full bg-success-bright inline-block animate-pulse"></span>
            Semester Aktif: 2025/2026 Ganjil
          </div>
        </header>
        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
