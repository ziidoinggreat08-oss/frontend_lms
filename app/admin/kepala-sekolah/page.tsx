"use client";

import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ExcelImportToolbar } from "@/components/admin/ExcelImportToolbar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type KepalaSekolah = {
  id: number;
  user_id: number;
  nip: string;
  nama_lengkap: string;
  no_telepon: string;
  email: string;
  username: string;
};

export default function KepalaSekolahPage() {
  const [data, setData] = useState<KepalaSekolah[]>([]);
  const [form, setForm] = useState({
    nip: "",
    nama_lengkap: "",
    username: "",
    email: "",
    password: "",
    no_telepon: "",
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_URL}/api/kepala-sekolah`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      const json = await res.json();
      setData(json || []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat data kepala sekolah");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setForm({
      nip: "",
      nama_lengkap: "",
      username: "",
      email: "",
      password: "",
      no_telepon: "",
    });
    setEditingId(null);
    setError("");
    setIsOpen(true);
  };

  const openEdit = (item: KepalaSekolah) => {
    setForm({
      nip: item.nip || "",
      nama_lengkap: item.nama_lengkap,
      username: item.username || "",
      email: item.email || "",
      password: "",
      no_telepon: item.no_telepon || "",
    });
    setEditingId(item.id);
    setError("");
    setIsOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `${API_URL}/api/kepala-sekolah/${editingId}` : `${API_URL}/api/kepala-sekolah`;
    const method = editingId ? "PUT" : "POST";

    if (!editingId && !form.password) {
      setError("Password wajib diisi untuk kepala sekolah baru");
      return;
    }

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Gagal menyimpan data");
      }

      setMessage(editingId ? "Data kepala sekolah berhasil diubah" : "Kepala sekolah baru berhasil ditambahkan");
      setTimeout(() => setMessage(""), 3500);
      setIsOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan");
    }
  };

  const remove = (id: number) => {
    setDeleteId(id);
  };

  const confirmDelete = async () => {
    if (deleteId === null) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`${API_URL}/api/kepala-sekolah/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (!res.ok) throw new Error("Gagal menghapus data");
      setMessage("Data kepala sekolah berhasil dihapus");
      setTimeout(() => setMessage(""), 3500);
      setDeleteId(null);
      loadData();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus kepala sekolah");
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-surface rounded-xl shadow-sm p-6 max-w-6xl mx-auto mt-6 text-ink border border-line-subtle">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-strong">Manajemen Kepala Sekolah</h1>
          <p className="text-xs text-ink-muted mt-1">Kelola data pimpinan sekolah dan akun akses sistem</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExcelImportToolbar
            entityLabel="Kepala Sekolah"
            templateConfig={{
              fileName: "template_import_kepala_sekolah.xlsx",
              sheetName: "KepalaSekolah",
              columns: [
                { key: "nip", label: "NIP", required: true, description: "Nomor Induk Pegawai (unik)", example: "197501012000011001" },
                { key: "nama_lengkap", label: "Nama Lengkap", required: true, description: "Nama lengkap kepala sekolah", example: "Drs. H. Mulyadi, M.M." },
                { key: "username", label: "Username", required: true, description: "Username login (unik)", example: "mulyadi.kepsek" },
                { key: "email", label: "Email", required: true, description: "Email aktif (unik)", example: "kepsek@sekolah.sch.id" },
                { key: "password", label: "Password", description: "Kosongkan untuk default admin123", example: "admin123" },
                { key: "no_telepon", label: "No Telepon", description: "Nomor HP aktif", example: "081312345678" },
              ],
            }}
            mapAndValidateRow={(raw) => {
              const nip = raw.nip || "";
              const nama = raw.nama_lengkap || "";
              const username = raw.username || "";
              const email = raw.email || "";
              const summary = `${nama || "(Tanpa Nama)"} (${nip || "-"})`;
              if (!nip || !nama || !username || !email) {
                return { ok: false, summary, error: "nip, nama_lengkap, username, dan email wajib diisi" };
              }
              return {
                ok: true,
                summary,
                payload: {
                  nip,
                  nama_lengkap: nama,
                  username,
                  email,
                  password: raw.password || "admin123",
                  no_telepon: raw.no_telepon || "",
                },
              };
            }}
            submitRow={async (payload) => {
              const res = await fetch(`${API_URL}/api/kepala-sekolah`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
                body: JSON.stringify(payload),
              });
              if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Gagal menyimpan kepala sekolah");
              }
            }}
            onCompleted={(count) => {
              setMessage(`${count} data kepala sekolah berhasil diimpor`);
              setTimeout(() => setMessage(""), 3500);
              loadData();
            }}
          />
          <button
            onClick={openCreate}
            className="bg-primary hover:bg-primary-hover text-on-primary px-4 py-2.5 rounded-lg text-sm font-semibold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span>+</span> Tambah Kepala Sekolah
          </button>
        </div>
      </div>

      {message && (
        <div className="mb-4 p-3 bg-success-soft text-success rounded-lg border border-success-border text-sm flex items-center gap-2">
          <span>✓</span> {message}
        </div>
      )}

      <div className="overflow-x-auto custom-scrollbar rounded-lg border border-line">
        <table className="w-full text-left border-collapse text-sm">
          <thead>
            <tr className="bg-app border-b border-line text-ink-muted uppercase text-xs">
              <th className="p-4 font-semibold">NIP</th>
              <th className="p-4 font-semibold">Nama Lengkap</th>
              <th className="p-4 font-semibold">Akun (Username / Email)</th>
              <th className="p-4 font-semibold">No. Telepon</th>
              <th className="p-4 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-ink-muted">Memuat data...</td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-8 text-center text-ink-muted">Belum ada data kepala sekolah</td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="border-b border-line-subtle hover:bg-app/80 transition">
                  <td className="p-4 text-xs font-mono text-ink-secondary">
                    {item.nip || <span className="text-ink-muted italic">Tanpa NIP</span>}
                  </td>
                  <td className="p-4 font-semibold text-ink">{item.nama_lengkap}</td>
                  <td className="p-4 text-xs">
                    <p className="font-medium text-ink">{item.username}</p>
                    <p className="text-ink-muted">{item.email}</p>
                  </td>
                  <td className="p-4 text-xs text-ink-secondary">{item.no_telepon || "-"}</td>
                  <td className="p-4 text-right whitespace-nowrap">
                    <button
                      onClick={() => openEdit(item)}
                      className="text-info hover:text-primary-text mr-4 font-medium text-xs hover:underline"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(item.id)}
                      className="text-danger hover:text-danger-strong font-medium text-xs hover:underline"
                    >
                      Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {isOpen && (
        <div className="fixed inset-0 bg-overlay/50 flex items-center justify-center p-4 z-50 backdrop-blur-xs">
          <form
            onSubmit={save}
            className="bg-surface p-6 rounded-xl w-full max-w-lg shadow-2xl border border-line-subtle animate-in fade-in zoom-in-95 duration-150"
          >
            <h2 className="text-xl font-bold mb-5 text-ink-strong border-b pb-3">
              {editingId ? "Edit Kepala Sekolah" : "Tambah Kepala Sekolah"}
            </h2>

            {error && (
              <div className="mb-4 p-2.5 bg-danger-soft text-danger rounded-lg border border-danger-border text-xs">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Dr. H. Ahmad Sudrajat, M.Pd"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.nama_lengkap}
                  onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                  required
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                    NIP
                  </label>
                  <input
                    type="text"
                    placeholder="Nomor Induk Pegawai"
                    className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                    value={form.nip}
                    onChange={(e) => setForm({ ...form, nip: e.target.value })}
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                    No. Telepon
                  </label>
                  <input
                    type="text"
                    placeholder="0812xxxxxxxx"
                    className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                    value={form.no_telepon}
                    onChange={(e) => setForm({ ...form, no_telepon: e.target.value })}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                    Username *
                  </label>
                  <input
                    type="text"
                    placeholder="Username login"
                    className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                    value={form.username}
                    onChange={(e) => setForm({ ...form, username: e.target.value })}
                    required
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                    Email *
                  </label>
                  <input
                    type="email"
                    placeholder="kepsek@educlass.com"
                    className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  {editingId ? "Password Baru (Opsional)" : "Password *"}
                </label>
                <input
                  type="password"
                  placeholder={editingId ? "Kosongkan jika tidak ingin mengubah password" : "Minimal 6 karakter"}
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  {...(!editingId ? { required: true } : {})}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 mt-7 pt-4 border-t border-line-subtle">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 border border-line-strong text-ink-body rounded-lg text-sm font-semibold hover:bg-app transition"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-primary hover:bg-primary-hover text-on-primary rounded-lg text-sm font-semibold transition shadow-sm"
              >
                Simpan
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteId !== null}
        title="Hapus Data Kepala Sekolah"
        message="Apakah Anda yakin ingin menghapus data kepala sekolah beserta akunnya?"
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

