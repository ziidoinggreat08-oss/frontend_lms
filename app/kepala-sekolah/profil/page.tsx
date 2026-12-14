"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

const api = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function KepalaSekolahProfilPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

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
        console.error("Gagal memuat profil kepala sekolah:", err);
      } finally {
        setLoading(false);
      }
    };

    void loadProfile();
  }, [router]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");
    localStorage.removeItem("user");
    router.push("/login");
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto p-12 text-center text-ink-subtle">
        <div className="animate-spin w-8 h-8 border-3 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
        Memuat profil pimpinan lembaga dari database...
      </div>
    );
  }

  const p = profile || {};

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-12">
      {/* Header Bar */}
      <div className="bg-surface p-6 rounded-3xl border border-line/80 shadow-xs">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary-soft text-[11px] font-bold text-primary-text mb-2 border border-on-primary-muted">
          <span>👤</span>
          <span>Identitas Pimpinan Lembaga (View-Only)</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-ink tracking-tight">
          Profil Akun Kepala Sekolah
        </h1>
        <p className="text-xs text-ink-muted mt-1">
          Kredensial resmi dan rincian identitas pimpinan eksekutif SMK Citra Negara di platform Edu Class.
        </p>
      </div>

      {/* Main Profile Card */}
      <div className="bg-surface rounded-3xl border border-line/80 overflow-hidden shadow-xs">
        {/* Cover Banner Mewah dengan Avatar & Nama di Dalamnya */}
        <div className="bg-gradient-to-r from-primary-deep via-primary-navy to-primary p-6 sm:p-8 rounded-t-3xl relative">
          <div className="absolute right-6 top-6">
            <span className="px-3.5 py-1.5 bg-on-primary/20 backdrop-blur-md rounded-full text-xs font-bold text-on-primary border border-on-primary/20 shadow-xs">
              PIMPINAN SEKOLAH
            </span>
          </div>

          <div className="flex items-center gap-4 sm:gap-6 pt-2">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-on-primary/10 backdrop-blur-md p-1.5 border border-on-primary/30 shadow-lg shrink-0 flex items-center justify-center">
              <div className="w-full h-full rounded-xl bg-surface flex items-center justify-center text-3xl sm:text-4xl shadow-xs">
                👔
              </div>
            </div>
            <div className="text-on-primary space-y-1">
              <h2 className="text-xl sm:text-3xl font-black tracking-tight text-on-primary drop-shadow-sm">
                {p.nama_lengkap || p.username || "-"}
              </h2>
              <p className="text-xs sm:text-sm font-semibold text-on-primary-muted flex items-center gap-2">
                <span>NIP: {p.nip && p.nip !== "-" ? p.nip : "-"}</span>
                <span>&bull;</span>
                <span>SMK Citra Negara</span>
              </p>
            </div>
          </div>
        </div>

        {/* Info details Murni Database */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">NIP Kepegawaian</p>
              <p className="font-mono font-bold text-ink text-sm">
                {p.nip && p.nip !== "-" ? p.nip : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Jabatan Formal</p>
              <p className="font-bold text-ink text-sm">
                {p.jabatan || "Kepala Sekolah (Pimpinan Eksekutif)"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Username Login</p>
              <p className="font-mono font-bold text-ink text-sm">
                @{p.username || "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Email Kedinasan</p>
              <p className="font-bold text-ink text-sm">
                {p.email || "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Nomor Telepon</p>
              <p className="font-mono font-bold text-ink text-sm">
                {p.no_telepon && p.no_telepon !== "-" ? p.no_telepon : "-"}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-app border border-line-subtle space-y-1">
              <p className="text-ink-subtle font-medium">Hak Akses Sistem</p>
              <span className="inline-block px-2.5 py-1 rounded-full bg-primary-soft text-primary-text font-bold text-[11px] border border-primary-border mt-0.5">
                Read-Only (Monitoring Makro & Laporan)
              </span>
            </div>
          </div>

          {/* Security & Access Statement */}
          <div className="p-4 rounded-2xl bg-warning-soft/70 border border-warning-border text-xs text-warning-strong space-y-1">
            <p className="font-bold flex items-center gap-1.5">
              <span>🛡️</span>
              <span>Kebijakan Keamanan Akun Pimpinan</span>
            </p>
            <p className="text-[11px] text-warning-strong leading-relaxed">
              Role Kepala Sekolah difokuskan pada pengawasan mutu dan rekapitulasi penilaian sekolah. Seluruh hak manipulasi akun dan master data berada di bawah kendali Administrator Sekolah.
            </p>
          </div>

          {/* Logout Action */}
          <div className="pt-4 border-t border-line-subtle flex items-center justify-between">
            <span className="text-xs text-ink-subtle">
              Sesi terenkripsi token JWT aktif
            </span>
            <button
              onClick={() => setShowLogoutModal(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-danger hover:bg-accent-rose text-on-primary font-bold text-xs transition shadow-sm cursor-pointer"
            >
              <span>🚪</span>
              <span>Keluar dari Akun</span>
            </button>
          </div>
        </div>
      </div>

      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-overlay/50 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-surface rounded-3xl border border-line max-w-sm w-full p-6 shadow-xl space-y-4">
            <div className="w-12 h-12 rounded-2xl bg-danger-soft text-danger flex items-center justify-center text-xl mx-auto">
              🚪
            </div>
            <h3 className="text-base font-bold text-ink text-center">
              Konfirmasi Keluar Akun
            </h3>
            <p className="text-xs text-ink-muted text-center leading-relaxed">
              Apakah Anda yakin ingin mengakhiri sesi login Kepala Sekolah?
            </p>
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowLogoutModal(false)}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-ink-secondary hover:bg-surface-muted rounded-xl transition cursor-pointer"
              >
                Batal
              </button>
              <button
                onClick={handleLogout}
                className="flex-1 py-2.5 px-4 text-xs font-bold text-on-primary bg-danger hover:bg-accent-rose rounded-xl transition shadow-sm cursor-pointer"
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
