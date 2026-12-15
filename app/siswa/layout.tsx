"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Bell,
  BookOpen,
  Calendar,
  ClipboardList,
  Clock,
  FileText,
  FolderClock,
  GraduationCap,
  LayoutDashboard,
  LogOut,
  Menu,
  User,
} from "lucide-react";

const menu = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/siswa/dashboard" },
  { icon: BookOpen, label: "Materi Belajar", href: "/siswa/materi" },
  { icon: ClipboardList, label: "Tugas Siswa", href: "/siswa/tugas" },
  { icon: Clock, label: "Quiz Interaktif", href: "/siswa/quiz" },
  { icon: FileText, label: "Ujian Semester", href: "/siswa/ujian" },
  { icon: FolderClock, label: "Riwayat Tugas", href: "/siswa/riwayat-tugas" },
  { icon: Calendar, label: "Jadwal Belajar", href: "/siswa/jadwal" },
  { icon: Bell, label: "Notifikasi", href: "/siswa/notifikasi" },
  { icon: User, label: "Profil Saya", href: "/siswa/profil" },
];

export default function SiswaLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    const role = localStorage.getItem("role");
    const userData = localStorage.getItem("user");

    if (!token || role !== "siswa") {
      router.replace("/login");
      return;
    }

    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, [router]);

  const handleLogout = () => {
    localStorage.clear();
    router.push("/login");
  };

  const title = menu.find((item) => item.href === pathname)?.label || "Portal Siswa";

  return (
    <div className="flex h-screen overflow-hidden bg-app text-ink">
      {/* Sidebar Siswa */}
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
            <p className="text-[10px] text-ink-subtle font-medium mt-0.5">Portal Siswa</p>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto custom-scrollbar p-4">
          <div className="space-y-1">
            {menu.slice(0, 5).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                    pathname === item.href
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-ink-secondary hover:bg-surface-muted hover:text-ink-strong"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          <p className="px-3 pt-5 pb-2 text-[10px] font-bold uppercase tracking-wider text-ink-subtle">
            Aktivitas &amp; Akun
          </p>

          <div className="space-y-1">
            {menu.slice(5).map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-semibold transition ${
                    pathname === item.href
                      ? "bg-primary text-on-primary shadow-sm"
                      : "text-ink-secondary hover:bg-surface-muted hover:text-ink-strong"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>
        </nav>

        {/* User Card & Logout */}
        <div className="border-t border-line-subtle p-4 bg-app/70 mt-auto shrink-0">
          <div className="flex items-center gap-3 mb-3">
            <div className="h-8 w-8 rounded-full bg-primary flex items-center justify-center font-bold text-xs text-on-primary shrink-0 shadow-xs">
              {user?.username?.charAt(0).toUpperCase() || "S"}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-bold text-ink truncate">{user?.username || "Siswa"}</p>
              <p className="text-[10px] text-ink-subtle capitalize">Peserta Didik</p>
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
        <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-line bg-surface/95 px-4 sm:px-8 backdrop-blur-md shrink-0">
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
              <p className="text-[10px] font-bold uppercase tracking-widest text-ink-subtle">Edu Class / Siswa</p>
              <h2 className="text-base font-bold capitalize text-primary-text leading-tight">{title}</h2>
            </div>
          </div>
          <div className="hidden sm:flex items-center gap-2 rounded-full bg-success-soft px-3 py-1.5 text-xs font-semibold text-success">
            <span className="h-2 w-2 rounded-full bg-success-bright animate-pulse" />
            Aktif Belajar
          </div>
        </header>

        <main className="flex-1 overflow-y-auto custom-scrollbar p-4 sm:p-6 md:p-8">{children}</main>
      </div>
    </div>
  );
}
