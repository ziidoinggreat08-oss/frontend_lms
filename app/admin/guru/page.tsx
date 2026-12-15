"use client";

import { useEffect, useState } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ExcelImportToolbar } from "@/components/admin/ExcelImportToolbar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Guru = {
  id: number;
  user_id: number;
  nip: string;
  nama_lengkap: string;
  jenis_kelamin: "L" | "P";
  no_telepon: string;
  alamat: string;
  status: "aktif" | "nonaktif";
  email: string;
  username: string;
  mata_pelajaran_ids?: number[];
  mata_pelajaran?: string[];
  kelas_ids?: number[];
  kelas_diampu?: string[];
};

type KelasOption = {
  id: number;
  nama_kelas: string;
  tingkat?: string;
};

type MataPelajaran = {
  id: number;
  kode_mapel: string;
  nama_mapel: string;
  kelompok: string;
  deskripsi: string;
};

export default function GuruPage() {
  const [data, setData] = useState<Guru[]>([]);
  const [mapelList, setMapelList] = useState<MataPelajaran[]>([]);
  const [kelasList, setKelasList] = useState<KelasOption[]>([]);
  const [form, setForm] = useState({
    nip: "",
    nama_lengkap: "",
    username: "",
    email: "",
    password: "",
    jenis_kelamin: "L" as "L" | "P",
    no_telepon: "",
    alamat: "",
    status: "aktif" as "aktif" | "nonaktif",
    mata_pelajaran_ids: [] as number[],
    kelas_ids: [] as number[],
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
      const res = await fetch(`${API_URL}/api/guru`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      const json = await res.json();
      setData(json || []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat data guru");
    } finally {
      setLoading(false);
    }
  };

  const loadMapel = async () => {
    try {
      const res = await fetch(`${API_URL}/api/mata-pelajaran`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (res.ok) {
        const json = await res.json();
        setMapelList(json || []);
      }
    } catch (e) {
      console.error("Gagal memuat mata pelajaran:", e);
    }
  };

  const loadKelas = async () => {
    try {
      const res = await fetch(`${API_URL}/api/kelas`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (res.ok) {
        const json = await res.json();
        setKelasList(json || []);
      }
    } catch (e) {
      console.error("Gagal memuat kelas:", e);
    }
  };

  useEffect(() => {
    loadData();
    loadMapel();
    loadKelas();
  }, []);

  const openCreate = () => {
    setForm({
      nip: "",
      nama_lengkap: "",
      username: "",
      email: "",
      password: "",
      jenis_kelamin: "L",
      no_telepon: "",
      alamat: "",
      status: "aktif",
      mata_pelajaran_ids: [],
      kelas_ids: [],
    });
    setEditingId(null);
    setError("");
    setIsOpen(true);
  };

  const openEdit = (item: Guru) => {
    setForm({
      nip: item.nip || "",
      nama_lengkap: item.nama_lengkap,
      username: item.username || "",
      email: item.email || "",
      password: "",
      jenis_kelamin: item.jenis_kelamin || "L",
      no_telepon: item.no_telepon || "",
      alamat: item.alamat || "",
      status: item.status || "aktif",
      mata_pelajaran_ids: item.mata_pelajaran_ids || [],
      kelas_ids: item.kelas_ids || [],
    });
    setEditingId(item.id);
    setError("");
    setIsOpen(true);
  };

  const handleAddMapel = (id: number) => {
    if (!id) return;
    if (!form.mata_pelajaran_ids.includes(id)) {
      setForm((prev) => ({
        ...prev,
        mata_pelajaran_ids: [...prev.mata_pelajaran_ids, id],
      }));
    }
  };

  const handleRemoveMapel = (id: number) => {
    setForm((prev) => ({
      ...prev,
      mata_pelajaran_ids: prev.mata_pelajaran_ids.filter((item) => item !== id),
    }));
  };

  const handleAddKelas = (id: number) => {
    if (!id) return;
    if (!form.kelas_ids.includes(id)) {
      setForm((prev) => ({
        ...prev,
        kelas_ids: [...prev.kelas_ids, id],
      }));
    }
  };

  const handleRemoveKelas = (id: number) => {
    setForm((prev) => ({
      ...prev,
      kelas_ids: prev.kelas_ids.filter((item) => item !== id),
    }));
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingId ? `${API_URL}/api/guru/${editingId}` : `${API_URL}/api/guru`;
    const method = editingId ? "PUT" : "POST";

    if (!editingId && !form.password) {
      setError("Password wajib diisi untuk guru baru");
      return;
    }

    if (form.mata_pelajaran_ids.length === 0) {
      setError("Minimal 1 mata pelajaran yang diampu wajib dipilih");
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
        throw new Error(text || "Gagal menyimpan data guru");
      }

      setMessage(editingId ? "Data guru berhasil diubah" : "Guru baru berhasil ditambahkan");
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
      const res = await fetch(`${API_URL}/api/guru/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (!res.ok) throw new Error("Gagal menghapus guru");
      setMessage("Data guru berhasil dihapus");
      setTimeout(() => setMessage(""), 3500);
      setDeleteId(null);
      loadData();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus data guru");
      setDeleteId(null);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="bg-surface rounded-xl shadow-sm p-6 max-w-6xl mx-auto mt-6 text-ink border border-line-subtle">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-ink-strong">Manajemen Guru</h1>
          <p className="text-xs text-ink-muted mt-1">Kelola data tenaga pendidik, mata pelajaran yang diampu, dan akun login pengajar</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ExcelImportToolbar
            entityLabel="Guru"
            templateConfig={{
              fileName: "template_import_guru.xlsx",
              sheetName: "Guru",
              columns: [
                { key: "nip", label: "NIP", required: true, description: "Nomor Induk Pegawai (unik)", example: "198501012010011001" },
                { key: "nama_lengkap", label: "Nama Lengkap", required: true, description: "Nama lengkap beserta gelar", example: "Budi Santoso, S.Pd." },
                { key: "username", label: "Username", required: true, description: "Username login guru (unik)", example: "budi.santoso" },
                { key: "email", label: "Email", required: true, description: "Email guru (unik)", example: "budi@sekolah.sch.id" },
                { key: "password", label: "Password", description: "Kosongkan untuk default admin123", example: "admin123" },
                { key: "jenis_kelamin", label: "Jenis Kelamin", required: true, description: "Isi L atau P", example: "L" },
                { key: "kode_mapel", label: "Kode Mapel", required: true, description: "Kode atau nama mapel (pisahkan koma jika > 1)", example: mapelList[0]?.kode_mapel || "MTK" },
                { key: "kelas_diampu", label: "Kelas Diampu", description: "Opsional: nama kelas dipisahkan koma", example: kelasList[0]?.nama_kelas || "X RPL 1" },
                { key: "no_telepon", label: "No Telepon", description: "Nomor HP aktif", example: "081234567890" },
                { key: "alamat", label: "Alamat", description: "Alamat rumah", example: "Jl. Pendidikan No. 5" },
                { key: "status", label: "Status", description: "aktif / nonaktif (default: aktif)", example: "aktif" },
              ],
              referenceNotes: [
                { title: "Kode Mapel", values: mapelList.map((m) => `${m.kode_mapel} (${m.nama_mapel})`) },
                { title: "Nama Kelas", values: kelasList.map((k) => k.nama_kelas) },
              ],
            }}
            mapAndValidateRow={(raw) => {
              const nip = raw.nip || "";
              const nama = raw.nama_lengkap || "";
              const username = raw.username || "";
              const email = raw.email || "";
              const jk = (raw.jenis_kelamin || "").toUpperCase();
              const summary = `${nama || "(Tanpa Nama)"} (${nip || "-"})`;

              if (!nip || !nama || !username || !email) {
                return { ok: false, summary, error: "nip, nama_lengkap, username, dan email wajib diisi" };
              }
              if (jk !== "L" && jk !== "P") {
                return { ok: false, summary, error: "jenis_kelamin wajib L atau P" };
              }

              const mapelTokens = (raw.kode_mapel || raw.mata_pelajaran || "")
                .split(",")
                .map((s) => s.trim().toLowerCase())
                .filter(Boolean);
              const matchedMapelIds: number[] = [];
              for (const tok of mapelTokens) {
                const found = mapelList.find(
                  (m) => m.kode_mapel.toLowerCase() === tok || m.nama_mapel.toLowerCase() === tok
                );
                if (!found) {
                  return { ok: false, summary, error: `Mapel "${tok}" tidak ditemukan` };
                }
                if (!matchedMapelIds.includes(found.id)) matchedMapelIds.push(found.id);
              }
              if (matchedMapelIds.length === 0) {
                return { ok: false, summary, error: "Minimal 1 kode_mapel wajib diisi" };
              }

              const kelasTokens = (raw.kelas_diampu || "")
                .split(",")
                .map((s) => s.trim().toLowerCase())
                .filter(Boolean);
              const matchedKelasIds: number[] = [];
              for (const tok of kelasTokens) {
                const found = kelasList.find((k) => k.nama_kelas.toLowerCase() === tok);
                if (!found) {
                  return { ok: false, summary, error: `Kelas "${tok}" tidak ditemukan` };
                }
                if (!matchedKelasIds.includes(found.id)) matchedKelasIds.push(found.id);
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
                  jenis_kelamin: jk as "L" | "P",
                  no_telepon: raw.no_telepon || "",
                  alamat: raw.alamat || "",
                  status: (raw.status === "nonaktif" ? "nonaktif" : "aktif") as "aktif" | "nonaktif",
                  mata_pelajaran_ids: matchedMapelIds,
                  kelas_ids: matchedKelasIds,
                },
              };
            }}
            submitRow={async (payload) => {
              const res = await fetch(`${API_URL}/api/guru`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
                body: JSON.stringify(payload),
              });
              if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Gagal menyimpan data guru");
              }
            }}
            onCompleted={(count) => {
              setMessage(`${count} data guru berhasil diimpor`);
              setTimeout(() => setMessage(""), 3500);
              loadData();
            }}
          />
          <button
            onClick={openCreate}
            className="bg-primary hover:bg-primary-hover text-on-primary px-4 py-2.5 rounded-lg text-sm font-semibold transition flex items-center gap-2 shadow-sm cursor-pointer"
          >
            <span>+</span> Tambah Guru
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
              <th className="p-4 font-semibold">Mata Pelajaran Diampu</th>
              <th className="p-4 font-semibold">Kelas Diampu</th>
              <th className="p-4 font-semibold">Akun (Username / Email)</th>
              <th className="p-4 font-semibold">L/P</th>
              <th className="p-4 font-semibold">No. Telepon</th>
              <th className="p-4 font-semibold">Status</th>
              <th className="p-4 font-semibold text-right">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-ink-muted">Memuat data...</td>
              </tr>
            ) : data.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-ink-muted">Belum ada data guru</td>
              </tr>
            ) : (
              data.map((item) => (
                <tr key={item.id} className="border-b border-line-subtle hover:bg-app/80 transition">
                  <td className="p-4 text-xs font-mono text-ink-secondary">
                    {item.nip || <span className="text-ink-subtle italic">Tanpa NIP</span>}
                  </td>
                  <td className="p-4 font-semibold text-ink">{item.nama_lengkap}</td>
                  <td className="p-4">
                    {item.mata_pelajaran && item.mata_pelajaran.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {item.mata_pelajaran.map((nama, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-soft text-primary-text border border-primary-border"
                          >
                            📖 {nama}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-ink-subtle text-xs italic">Belum ada mapel</span>
                    )}
                  </td>
                  <td className="p-4">
                    {item.kelas_diampu && item.kelas_diampu.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5 max-w-xs">
                        {item.kelas_diampu.map((namaKelas, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent-indigo-soft text-accent-indigo border border-accent-indigo-border"
                          >
                            🏫 {namaKelas}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="text-ink-subtle text-xs italic">Belum ada kelas</span>
                    )}
                  </td>
                  <td className="p-4 text-xs">
                    <p className="font-medium text-ink">{item.username}</p>
                    <p className="text-ink-muted">{item.email}</p>
                  </td>
                  <td className="p-4 text-xs font-medium">
                    {item.jenis_kelamin === "L" ? "Laki-laki" : "Perempuan"}
                  </td>
                  <td className="p-4 text-xs text-ink-secondary">{item.no_telepon || "-"}</td>
                  <td className="p-4">
                    <span
                      className={`inline-block border px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                        item.status === "aktif"
                          ? "bg-success-soft text-success border-success-border"
                          : "bg-danger-soft text-danger border-danger-border"
                      }`}
                    >
                      {item.status === "aktif" ? "Aktif" : "Nonaktif"}
                    </span>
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
          <form
            onSubmit={save}
            className="bg-surface p-6 rounded-xl w-full max-w-xl shadow-2xl border border-line-subtle max-h-[90vh] overflow-y-auto animate-in fade-in zoom-in-95 duration-150"
          >
            <h2 className="text-xl font-bold mb-5 text-ink-strong border-b pb-3">
              {editingId ? "Edit Data Guru" : "Tambah Guru Baru"}
            </h2>

            {error && (
              <div className="mb-4 p-2.5 bg-danger-soft text-danger rounded-lg border border-danger-border text-xs">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Nama Lengkap *
                </label>
                <input
                  type="text"
                  placeholder="Contoh: Dra. Siti Rahmawati, M.Pd"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.nama_lengkap}
                  onChange={(e) => setForm({ ...form, nama_lengkap: e.target.value })}
                  required
                />
              </div>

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
                  Jenis Kelamin *
                </label>
                <select
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info bg-surface text-sm"
                  value={form.jenis_kelamin}
                  onChange={(e) => setForm({ ...form, jenis_kelamin: e.target.value as "L" | "P" })}
                  required
                >
                  <option value="L">Laki-laki</option>
                  <option value="P">Perempuan</option>
                </select>
              </div>

              {/* Pemilihan Mata Pelajaran yang Diampu (Multi-Select Badge) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Mata Pelajaran yang Diampu *
                </label>
                
                <select
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info bg-surface text-sm mb-2"
                  value=""
                  onChange={(e) => handleAddMapel(Number(e.target.value))}
                >
                  <option value="">+ Pilih Mata Pelajaran untuk Ditambahkan...</option>
                  {mapelList
                    .filter((m) => !form.mata_pelajaran_ids.includes(m.id))
                    .map((m) => (
                      <option key={m.id} value={m.id}>
                        [{m.kode_mapel}] {m.nama_mapel} ({m.kelompok})
                      </option>
                    ))}
                </select>

                {/* Badge Tag Mapel Terpilih */}
                <div className="min-h-[42px] p-2 bg-app border border-line rounded-lg flex flex-wrap gap-2 items-center">
                  {form.mata_pelajaran_ids.length === 0 ? (
                    <span className="text-xs text-warning-bright font-medium italic">
                      ⚠️ Belum ada mata pelajaran dipilih (Wajib pilih minimal 1 mata pelajaran)
                    </span>
                  ) : (
                    form.mata_pelajaran_ids.map((id) => {
                      const mapel = mapelList.find((m) => m.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-primary-soft text-primary-text border border-primary-border rounded-lg text-xs font-semibold shadow-2xs"
                        >
                          <span>📖 {mapel ? `${mapel.nama_mapel} (${mapel.kode_mapel})` : `Mapel #${id}`}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveMapel(id)}
                            className="w-4 h-4 rounded-full bg-primary-border hover:bg-primary-border text-primary-text flex items-center justify-center font-bold text-xs transition"
                            title="Hapus mata pelajaran"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Pemilihan Kelas yang Diampu (Multi-Select Badge) */}
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Kelas yang Diampu (Opsional)
                </label>

                <select
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info bg-surface text-sm mb-2"
                  value=""
                  onChange={(e) => handleAddKelas(Number(e.target.value))}
                >
                  <option value="">+ Pilih Kelas untuk Ditambahkan...</option>
                  {kelasList
                    .filter((k) => !form.kelas_ids.includes(k.id))
                    .map((k) => (
                      <option key={k.id} value={k.id}>
                        {k.nama_kelas}
                      </option>
                    ))}
                </select>

                <div className="min-h-[42px] p-2 bg-app border border-line rounded-lg flex flex-wrap gap-2 items-center">
                  {form.kelas_ids.length === 0 ? (
                    <span className="text-xs text-ink-muted italic">
                      Belum ada kelas dipilih (bisa diatur sekarang atau lewat menu Kurikulum)
                    </span>
                  ) : (
                    form.kelas_ids.map((id) => {
                      const kls = kelasList.find((k) => k.id === id);
                      return (
                        <span
                          key={id}
                          className="inline-flex items-center gap-1.5 px-3 py-1 bg-accent-indigo-soft text-accent-indigo border border-accent-indigo-border rounded-lg text-xs font-semibold shadow-2xs"
                        >
                          <span>🏫 {kls ? kls.nama_kelas : `Kelas #${id}`}</span>
                          <button
                            type="button"
                            onClick={() => handleRemoveKelas(id)}
                            className="w-4 h-4 rounded-full bg-accent-indigo-border text-accent-indigo flex items-center justify-center font-bold text-xs transition cursor-pointer"
                            title="Hapus kelas"
                          >
                            ×
                          </button>
                        </span>
                      );
                    })
                  )}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Username Akun *
                </label>
                <input
                  type="text"
                  placeholder="Username untuk login"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.username}
                  onChange={(e) => setForm({ ...form, username: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Email Akun *
                </label>
                <input
                  type="email"
                  placeholder="guru@educlass.com"
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  {editingId ? "Password Baru (Opsional)" : "Password *"}
                </label>
                <input
                  type="password"
                  placeholder={editingId ? "Kosongkan jika tidak diubah" : "Minimal 6 karakter"}
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  {...(!editingId ? { required: true } : {})}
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

              <div>
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Status Kepegawaian *
                </label>
                <select
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info bg-surface text-sm"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value as "aktif" | "nonaktif" })}
                  required
                >
                  <option value="aktif">Aktif</option>
                  <option value="nonaktif">Nonaktif</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold text-ink-body mb-1.5 uppercase tracking-wider">
                  Alamat Rumah
                </label>
                <textarea
                  rows={2}
                  placeholder="Alamat domisili lengkap..."
                  className="w-full border border-line-strong p-2.5 rounded-lg outline-none focus:border-info focus:ring-1 focus:ring-info text-sm resize-none"
                  value={form.alamat}
                  onChange={(e) => setForm({ ...form, alamat: e.target.value })}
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
        title="Hapus Data Guru"
        message="Apakah Anda yakin ingin menghapus guru ini beserta akun login-nya?"
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
