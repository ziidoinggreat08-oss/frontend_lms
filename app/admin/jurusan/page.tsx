"use client";

import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ExcelImportToolbar } from "@/components/admin/ExcelImportToolbar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Jurusan = {
  id: number;
  kode_jurusan: string;
  nama_jurusan: string;
  deskripsi: string;
};

export default function JurusanPage() {
  const [data, setData] = useState<Jurusan[]>([]);
  const [form, setForm] = useState({ kode_jurusan: "", nama_jurusan: "", deskripsi: "" });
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
      const res = await fetch(`${API_URL}/api/jurusan`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` }
      });
      const json = await res.json();
      setData(json || []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat data jurusan");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setForm({ kode_jurusan: "", nama_jurusan: "", deskripsi: "" });
    setEditingId(null);
    setError("");
    setIsOpen(true);
  };

  const openEdit = (item: Jurusan) => {
    setForm({
      kode_jurusan: item.kode_jurusan,
      nama_jurusan: item.nama_jurusan,
      deskripsi: item.deskripsi || ""
    });
    setEditingId(item.id);
    setError("");
    setIsOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `${API_URL}/api/jurusan/${editingId}` : `${API_URL}/api/jurusan`;
    const method = editingId ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`
        },
        body: JSON.stringify(form),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Gagal menyimpan data");
      }

      setMessage(editingId ? "Jurusan berhasil diperbarui" : "Jurusan baru berhasil ditambahkan");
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
      const res = await fetch(`${API_URL}/api/jurusan/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` }
      });
      if (!res.ok) throw new Error("Gagal menghapus data");
      setMessage("Jurusan berhasil dihapus");
      setTimeout(() => setMessage(""), 3500);
      setDeleteId(null);
      loadData();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus jurusan");
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-surface rounded-xl shadow-sm p-6 max-w-6xl mx-auto mt-6 text-ink border border-line-subtle">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-strong">Manajemen Jurusan</h1>
          <p className="text-xs text-ink-muted mt-1">Kelola data program & kompetensi keahlian</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExcelImportToolbar
            entityLabel="Jurusan"
            templateConfig={{
              fileName: "template_import_jurusan.xlsx",
              sheetName: "Jurusan",
              columns: [
                { key: "kode_jurusan", label: "Kode Jurusan", required: true, description: "Singkatan kode jurusan (unik)", example: "RPL" },
                { key: "nama_jurusan", label: "Nama Jurusan", required: true, description: "Nama lengkap program keahlian", example: "Rekayasa Perangkat Lunak" },
                { key: "deskripsi", label: "Deskripsi", description: "Keterangan singkat kompetensi keahlian", example: "Fokus pada pengembangan perangkat lunak & web" },
              ],
            }}
            mapAndValidateRow={(raw) => {
              const kode = (raw.kode_jurusan || "").toUpperCase();
              const nama = raw.nama_jurusan || "";
              const summary = `${kode || "-"} - ${nama || "(Tanpa Nama)"}`;
              if (!kode || !nama) {
                return { ok: false, summary, error: "kode_jurusan dan nama_jurusan wajib diisi" };
              }
              return {
                ok: true,
                summary,
                payload: {
                  kode_jurusan: kode,
                  nama_jurusan: nama,
                  deskripsi: raw.deskripsi || "",
                },
              };
            }}
            submitRow={async (payload) => {
              const res = await fetch(`${API_URL}/api/jurusan`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
                body: JSON.stringify(payload),
              });
              if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Gagal menyimpan jurusan");
              }
            }}
            onCompleted={(count) => {
              setMessage(`${count} data jurusan berhasil diimpor`);
              setTimeout(() => setMessage(""), 3500);
              loadData();
            }}
          />
          <button
            onClick={openCreate}
            className="bg-primary hover:bg-primary-hover text-on-primary px-4 py-2.5 rounded-lg text-sm font-semibold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span>+</span> Tambah Jurusan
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
              <th className="p-4 font-semibold">Kode Jurusan</th>
              <th className="p-4 font-semibold">Nama Jurusan</th>
              <th className="p-4 font-semibold">Deskripsi</th>
              <th className="p-4 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-ink-muted">Memuat data...</td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-8 text-center text-ink-muted">Belum ada data jurusan</td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="border-b border-line-subtle hover:bg-app/80 transition">
                  <td className="p-4 font-semibold">
                    <span className="inline-block bg-primary-soft text-primary-text border border-primary-border px-2.5 py-1 rounded-md text-xs font-bold tracking-wide">
                      {item.kode_jurusan}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-ink">{item.nama_jurusan}</td>
                  <td className="p-4 text-ink-muted text-xs max-w-md truncate">
                    {item.deskripsi || "-"}
                  </td>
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
          <form onSubmit={save} className="bg-surface p-6 rounded-xl w-full max-w-md shadow-2xl border border-line-subtle animate-in fade-in zoom-in-95 duration-150">
            <h2 className="text-xl font-bold mb-5 text-ink-strong border-b pb-3">
              {editingId ? "Edit Jurusan" : "Tambah Jurusan Baru"}
            </h2>

            {error && (
              <div className="mb-4 p-2.5 bg-danger-soft text-danger rounded-lg border border-danger-border text-xs">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Kode Jurusan *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: PPLG, TJKT, AKL"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm uppercase"
                  value={form.kode_jurusan}
                  onChange={(e) => setForm({ ...form, kode_jurusan: e.target.value.toUpperCase() })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Nama Jurusan *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pengembangan Perangkat Lunak dan Gim"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.nama_jurusan}
                  onChange={(e) => setForm({ ...form, nama_jurusan: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  placeholder="Deskripsi singkat mengenai jurusan ini..."
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm resize-none"
                  value={form.deskripsi}
                  onChange={(e) => setForm({ ...form, deskripsi: e.target.value })}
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
        title="Hapus Jurusan"
        message="Apakah Anda yakin ingin menghapus jurusan ini?"
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

