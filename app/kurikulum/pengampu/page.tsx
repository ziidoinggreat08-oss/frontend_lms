"use client";

import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type PengampuItem = {
  id: number;
  guru_id: number;
  nama_guru: string;
  nip: string;
  mata_pelajaran_id: number;
  kode_mapel: string;
  nama_mapel: string;
  kelompok: string;
  kelas_id: number;
  nama_kelas: string;
  tingkat: string;
  tahun_ajaran_id: number;
  tahun_ajaran: string;
};

type OptionItem = {
  id: number;
  nama: string;
  info: string;
};

export default function KurikulumPengampuPage() {
  const [data, setData] = useState<PengampuItem[]>([]);
  const [guruOptions, setGuruOptions] = useState<OptionItem[]>([]);
  const [mapelOptions, setMapelOptions] = useState<OptionItem[]>([]);
  const [kelasOptions, setKelasOptions] = useState<OptionItem[]>([]);
  const [activeTA, setActiveTA] = useState<any>({ id: 1, nama: "" });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [search, setSearch] = useState("");
  const [kelompokFilter, setKelompokFilter] = useState("Semua");

  // Modal State CRUD
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState({
    guru_id: "",
    mata_pelajaran_id: "",
    kelas_id: "",
  });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: number;
    namaGuru: string;
    namaMapel: string;
    namaKelas: string;
  } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const headers = () => ({
    Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
  });

  const loadData = async () => {
    try {
      setLoading(true);
      const [resPengampu, resOptions] = await Promise.all([
        fetch(`${API_URL}/api/kurikulum/pengampu`, { headers: headers() }),
        fetch(`${API_URL}/api/kurikulum/options`, { headers: headers() }),
      ]);

      if (!resPengampu.ok) throw new Error(await resPengampu.text());
      const jsonPengampu = await resPengampu.json();
      setData(jsonPengampu || []);

      if (resOptions.ok) {
        const jsonOptions = await resOptions.json();
        setGuruOptions(jsonOptions.guru || []);
        setMapelOptions(jsonOptions.mapel || []);
        setKelasOptions(jsonOptions.kelas || []);
        if (jsonOptions.tahun_ajaran) setActiveTA(jsonOptions.tahun_ajaran);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Gagal memuat distribusi guru pengampu");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      guru_id: guruOptions[0] ? String(guruOptions[0].id) : "",
      mata_pelajaran_id: mapelOptions[0] ? String(mapelOptions[0].id) : "",
      kelas_id: kelasOptions[0] ? String(kelasOptions[0].id) : "",
    });
    setError("");
    setSuccessMsg("");
    setIsModalOpen(true);
  };

  const openEditModal = (item: PengampuItem) => {
    setEditingId(item.id);
    setForm({
      guru_id: String(item.guru_id),
      mata_pelajaran_id: String(item.mata_pelajaran_id),
      kelas_id: String(item.kelas_id),
    });
    setError("");
    setSuccessMsg("");
    setIsModalOpen(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSaving(true);
      setError("");

      const payload = {
        guru_id: Number(form.guru_id),
        mata_pelajaran_id: Number(form.mata_pelajaran_id),
        kelas_id: Number(form.kelas_id),
        tahun_ajaran_id: activeTA.id || 1,
      };

      const url = editingId
        ? `${API_URL}/api/kurikulum/pengampu/${editingId}`
        : `${API_URL}/api/kurikulum/pengampu`;
      const method = editingId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...headers(),
        },
        body: JSON.stringify(payload),
      });

      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.message || "Gagal menyimpan alokasi pengajar");

      setSuccessMsg(
        editingId
          ? "Alokasi guru pengampu berhasil diperbarui!"
          : "Alokasi guru pengampu baru berhasil ditambahkan!"
      );
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = (id: number, namaGuru: string, namaMapel: string, namaKelas: string) => {
    setDeleteTarget({ id, namaGuru, namaMapel, namaKelas });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      setError("");
      const res = await fetch(`${API_URL}/api/kurikulum/pengampu/${deleteTarget.id}`, {
        method: "DELETE",
        headers: headers(),
      });

      const resJson = await res.json();
      if (!res.ok) throw new Error(resJson.message || "Gagal menghapus alokasi pengajar");

      setSuccessMsg("Alokasi guru pengampu berhasil dihapus");
      setDeleteTarget(null);
      loadData();
    } catch (err: any) {
      setError(err.message || "Gagal menghapus");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const filtered = data.filter((item) => {
    const matchSearch =
      item.nama_mapel.toLowerCase().includes(search.toLowerCase()) ||
      item.kode_mapel.toLowerCase().includes(search.toLowerCase()) ||
      item.nama_guru.toLowerCase().includes(search.toLowerCase()) ||
      item.nama_kelas.toLowerCase().includes(search.toLowerCase());
    const matchKelompok =
      kelompokFilter === "Semua" || item.kelompok === kelompokFilter.toLowerCase();
    return matchSearch && matchKelompok;
  });

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      {/* Header Info */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-primary-text">Mata Pelajaran & Guru Pengampu</h1>
          <p className="text-xs text-ink-muted mt-1">
            Plotting alokasi mengajar guru, manajemen beban ajar, dan distribusi kurikulum mata pelajaran per rombel kelas.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={openAddModal}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-on-primary shadow-xs transition hover:bg-primary-hover active:scale-95"
          >
            + Tambah Alokasi Pengampu
          </button>
        </div>
      </div>

      {successMsg && (
        <div className="rounded-xl border border-success-border bg-success-soft p-4 text-xs font-semibold text-success animate-in fade-in">
          ✓ {successMsg}
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-danger-border bg-danger-soft p-4 text-xs text-danger-strong">
          ✕ {error}
        </div>
      )}

      {/* Filter Controls */}
      <div className="rounded-2xl border border-line bg-surface p-5 shadow-xs">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-ink-subtle">Pencarian Mapel / Guru / Kelas</label>
            <input
              type="text"
              placeholder="Ketik nama mapel, guru, kelas..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-line px-3.5 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            />
          </div>
          <div>
            <label className="mb-1 block text-[11px] font-bold uppercase text-ink-subtle">Kelompok Mata Pelajaran</label>
            <select
              value={kelompokFilter}
              onChange={(e) => setKelompokFilter(e.target.value)}
              className="w-full rounded-xl border border-line px-3.5 py-2 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
            >
              <option value="Semua">Semua Kelompok (Kejuruan, Umum, Muatan Lokal)</option>
              <option value="kejuruan">Kejuruan</option>
              <option value="umum">Umum</option>
              <option value="muatan_lokal">Muatan Lokal</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabel Alokasi Pengampu dengan Fitur Edit & Hapus */}
      <div className="overflow-hidden rounded-2xl border border-line bg-surface shadow-xs">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-line-subtle bg-app text-[11px] font-bold uppercase tracking-wider text-ink-subtle">
            <tr>
              <th className="py-3.5 px-5">Kelompok</th>
              <th className="py-3.5 px-4">Mata Pelajaran</th>
              <th className="py-3.5 px-4">Guru Pengampu</th>
              <th className="py-3.5 px-4">Rombel Kelas</th>
              <th className="py-3.5 px-4">Tahun Ajaran</th>
              <th className="py-3.5 px-5 text-right">Aksi Kelola</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line-subtle">
            {loading ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-ink-subtle">
                  Memuat data pengampu...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-ink-subtle">
                  Belum ada alokasi guru pengampu. Klik tombol di atas untuk menambah penugasan baru.
                </td>
              </tr>
            ) : (
              filtered.map((item) => (
                <tr key={item.id} className="transition hover:bg-app/70">
                  <td className="py-3.5 px-5">
                    <span
                      className={`inline-block rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                        item.kelompok === "kejuruan"
                          ? "bg-accent-indigo-soft text-accent-indigo"
                          : item.kelompok === "umum"
                          ? "bg-surface-muted text-ink-body"
                          : "bg-accent-teal-soft text-accent-teal"
                      }`}
                    >
                      {item.kelompok.replace("_", " ")}
                    </span>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-ink text-sm">{item.nama_mapel}</p>
                    <p className="text-[11px] text-ink-subtle font-mono">{item.kode_mapel}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <p className="font-bold text-primary-text">{item.nama_guru}</p>
                    <p className="text-[11px] text-ink-subtle">NIP: {item.nip}</p>
                  </td>
                  <td className="py-3.5 px-4">
                    <span className="inline-block rounded-lg bg-primary-soft px-2.5 py-1 font-semibold text-primary-text">
                      {item.nama_kelas}
                    </span>
                  </td>
                  <td className="py-3.5 px-4 text-ink-secondary font-medium">
                    {item.tahun_ajaran}
                  </td>
                  <td className="py-3.5 px-5 text-right space-x-2">
                    <button
                      onClick={() => openEditModal(item)}
                      className="rounded-lg border border-line bg-surface px-2.5 py-1 text-xs font-semibold text-ink-body hover:bg-app"
                    >
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(item.id, item.nama_guru, item.nama_mapel, item.nama_kelas)}
                      className="rounded-lg border border-danger-border bg-surface px-2.5 py-1 text-xs font-semibold text-danger hover:bg-danger-soft"
                    >
                      🗑️ Hapus
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL FORM TAMBAH / EDIT ALOKASI PENGAMPU */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/50 p-4 backdrop-blur-xs">
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg rounded-2xl bg-surface p-6 shadow-2xl animate-in fade-in duration-200"
          >
            <div className="flex items-center justify-between border-b border-line-subtle pb-3">
              <div>
                <h3 className="text-base font-bold text-ink">
                  {editingId ? "Edit Alokasi Guru Pengampu" : "Tambah Alokasi Guru Pengampu"}
                </h3>
                <p className="text-xs text-ink-subtle mt-0.5">Tahun Ajaran: {activeTA.nama || "Aktif"}</p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-ink-subtle hover:bg-surface-muted hover:text-ink-secondary"
              >
                ✕
              </button>
            </div>

            <div className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold text-ink-body mb-1">
                  1. Pilih Guru Pengajar <span className="text-danger">*</span>
                </label>
                <select
                  required
                  value={form.guru_id}
                  onChange={(e) => setForm({ ...form, guru_id: e.target.value })}
                  className="w-full rounded-xl border border-line p-2.5 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">-- Pilih Guru --</option>
                  {guruOptions.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.nama} (NIP: {g.info || "-"})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-body mb-1">
                  2. Pilih Mata Pelajaran <span className="text-danger">*</span>
                </label>
                <select
                  required
                  value={form.mata_pelajaran_id}
                  onChange={(e) => setForm({ ...form, mata_pelajaran_id: e.target.value })}
                  className="w-full rounded-xl border border-line p-2.5 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">-- Pilih Mata Pelajaran --</option>
                  {mapelOptions.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.nama} ({m.info})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink-body mb-1">
                  3. Pilih Rombel Kelas <span className="text-danger">*</span>
                </label>
                <select
                  required
                  value={form.kelas_id}
                  onChange={(e) => setForm({ ...form, kelas_id: e.target.value })}
                  className="w-full rounded-xl border border-line p-2.5 text-xs outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                >
                  <option value="">-- Pilih Rombel Kelas --</option>
                  {kelasOptions.map((k) => (
                    <option key={k.id} value={k.id}>
                      {k.nama} ({k.info})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2 border-t border-line-subtle pt-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-line px-4 py-2 text-xs font-semibold text-ink-secondary hover:bg-app"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving}
                className="rounded-xl bg-primary px-5 py-2 text-xs font-bold text-on-primary shadow-xs hover:bg-primary-hover disabled:opacity-50"
              >
                {saving ? "Menyimpan..." : editingId ? "Simpan Perubahan" : "Simpan Penugasan"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Hapus Alokasi Pengampu"
        message={`Hapus alokasi mengajar ${deleteTarget?.namaGuru || ""} untuk ${deleteTarget?.namaMapel || ""} di kelas ${deleteTarget?.namaKelas || ""}?`}
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
