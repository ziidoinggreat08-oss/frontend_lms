"use client";

import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ExcelImportToolbar } from "@/components/admin/ExcelImportToolbar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type MataPelajaran = {
  id: number;
  kode_mapel: string;
  nama_mapel: string;
  kelompok: "umum" | "kejuruan" | "muatan_lokal";
  deskripsi: string;
};

export default function MataPelajaranPage() {
  const [data, setData] = useState<MataPelajaran[]>([]);
  const [form, setForm] = useState({
    kode_mapel: "",
    nama_mapel: "",
    kelompok: "kejuruan" as "umum" | "kejuruan" | "muatan_lokal",
    deskripsi: "",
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
      const res = await fetch(`${API_URL}/api/mata-pelajaran`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` }
      });
      const json = await res.json();
      setData(json || []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat data mata pelajaran");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openCreate = () => {
    setForm({ kode_mapel: "", nama_mapel: "", kelompok: "kejuruan", deskripsi: "" });
    setEditingId(null);
    setError("");
    setIsOpen(true);
  };

  const openEdit = (item: MataPelajaran) => {
    setForm({
      kode_mapel: item.kode_mapel,
      nama_mapel: item.nama_mapel,
      kelompok: item.kelompok || "kejuruan",
      deskripsi: item.deskripsi || "",
    });
    setEditingId(item.id);
    setError("");
    setIsOpen(true);
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `${API_URL}/api/mata-pelajaran/${editingId}` : `${API_URL}/api/mata-pelajaran`;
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

      setMessage(editingId ? "Mata pelajaran berhasil diubah" : "Mata pelajaran baru berhasil ditambahkan");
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
      const res = await fetch(`${API_URL}/api/mata-pelajaran/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` }
      });
      if (!res.ok) throw new Error("Gagal menghapus data");
      setMessage("Mata pelajaran berhasil dihapus");
      setTimeout(() => setMessage(""), 3500);
      setDeleteId(null);
      loadData();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus mata pelajaran");
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const getBadgeColor = (kelompok: string) => {
    switch (kelompok) {
      case "umum":
        return "bg-primary-soft text-primary-text border-primary-border";
      case "kejuruan":
        return "bg-success-soft text-success border-success-border";
      case "muatan_lokal":
        return "bg-warning-soft text-warning border-warning-border";
      default:
        return "bg-app text-ink-body border-line";
    }
  };

  const getKelompokLabel = (kelompok: string) => {
    switch (kelompok) {
      case "umum":
        return "Umum";
      case "kejuruan":
        return "Kejuruan";
      case "muatan_lokal":
        return "Muatan Lokal";
      default:
        return kelompok;
    }
  };

  return (
    <div className="bg-surface rounded-xl shadow-sm p-6 max-w-6xl mx-auto mt-6 text-ink border border-line-subtle">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-strong">Manajemen Mata Pelajaran</h1>
          <p className="text-xs text-ink-muted mt-1">Kelola kurikulum dan daftar mata pelajaran sekolah</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExcelImportToolbar
            entityLabel="Mata Pelajaran"
            templateConfig={{
              fileName: "template_import_mata_pelajaran.xlsx",
              sheetName: "MataPelajaran",
              columns: [
                { key: "kode_mapel", label: "Kode Mapel", required: true, description: "Kode unik mata pelajaran", example: "PBO-XI" },
                { key: "nama_mapel", label: "Nama Mapel", required: true, description: "Nama mata pelajaran", example: "Pemrograman Berorientasi Objek" },
                { key: "kelompok", label: "Kelompok", required: true, description: "umum / kejuruan / muatan_lokal", example: "kejuruan" },
                { key: "deskripsi", label: "Deskripsi", description: "Deskripsi singkat mata pelajaran", example: "Konsep OOP dengan Java & TypeScript" },
              ],
            }}
            mapAndValidateRow={(raw) => {
              const kode = (raw.kode_mapel || "").toUpperCase();
              const nama = raw.nama_mapel || "";
              const kelompokRaw = (raw.kelompok || "kejuruan").toLowerCase().replace(/\s+/g, "_");
              const summary = `${kode || "-"} - ${nama || "(Tanpa Nama)"}`;

              if (!kode || !nama) {
                return { ok: false, summary, error: "kode_mapel dan nama_mapel wajib diisi" };
              }
              if (
                kelompokRaw !== "umum" &&
                kelompokRaw !== "kejuruan" &&
                kelompokRaw !== "muatan_lokal"
              ) {
                return { ok: false, summary, error: "kelompok wajib umum, kejuruan, atau muatan_lokal" };
              }

              return {
                ok: true,
                summary,
                payload: {
                  kode_mapel: kode,
                  nama_mapel: nama,
                  kelompok: kelompokRaw as "umum" | "kejuruan" | "muatan_lokal",
                  deskripsi: raw.deskripsi || "",
                },
              };
            }}
            submitRow={async (payload) => {
              const res = await fetch(`${API_URL}/api/mata-pelajaran`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
                body: JSON.stringify(payload),
              });
              if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Gagal menyimpan mata pelajaran");
              }
            }}
            onCompleted={(count) => {
              setMessage(`${count} mata pelajaran berhasil diimpor`);
              setTimeout(() => setMessage(""), 3500);
              loadData();
            }}
          />
          <button
            onClick={openCreate}
            className="bg-primary hover:bg-primary-hover text-on-primary px-4 py-2.5 rounded-lg text-sm font-semibold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span>+</span> Tambah Mata Pelajaran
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
              <th className="p-4 font-semibold">Kode Mapel</th>
              <th className="p-4 font-semibold">Nama Mata Pelajaran</th>
              <th className="p-4 font-semibold">Kelompok</th>
              <th className="p-4 font-semibold">Deskripsi</th>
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
                <td colSpan={5} className="p-8 text-center text-ink-muted">Belum ada mata pelajaran</td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="border-b border-line-subtle hover:bg-app/80 transition">
                  <td className="p-4 font-semibold">
                    <span className="inline-block bg-surface-muted text-ink border border-line-strong px-2 py-0.5 rounded text-xs font-mono">
                      {item.kode_mapel}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-ink">{item.nama_mapel}</td>
                  <td className="p-4">
                    <span className={`inline-block border px-2.5 py-0.5 rounded-full text-xs font-semibold ${getBadgeColor(item.kelompok)}`}>
                      {getKelompokLabel(item.kelompok)}
                    </span>
                  </td>
                  <td className="p-4 text-ink-muted text-xs max-w-xs truncate">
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
              {editingId ? "Edit Mata Pelajaran" : "Tambah Mata Pelajaran"}
            </h2>

            {error && (
              <div className="mb-4 p-2.5 bg-danger-soft text-danger rounded-lg border border-danger-border text-xs">
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Kode Mapel *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: RPL01, MTK, BING"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm uppercase"
                  value={form.kode_mapel}
                  onChange={(e) => setForm({ ...form, kode_mapel: e.target.value.toUpperCase() })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Nama Mata Pelajaran *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Pemrograman Web dan Perangkat Bergerak"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.nama_mapel}
                  onChange={(e) => setForm({ ...form, nama_mapel: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Kelompok *
                </label>
                <select
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info bg-surface text-sm"
                  value={form.kelompok}
                  onChange={(e) => setForm({ ...form, kelompok: e.target.value as any })}
                  required
                >
                  <option value="umum">Umum (Muatan Nasional & Kewilayahan)</option>
                  <option value="kejuruan">Kejuruan (Peminatan / Keahlian)</option>
                  <option value="muatan_lokal">Muatan Lokal</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Deskripsi
                </label>
                <textarea
                  rows={3}
                  placeholder="Deskripsi materi atau silabus mata pelajaran..."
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
        title="Hapus Mata Pelajaran"
        message="Apakah Anda yakin ingin menghapus mata pelajaran ini?"
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}

