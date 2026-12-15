"use client";

import { useEffect, useState, useMemo } from "react";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ExcelImportToolbar } from "@/components/admin/ExcelImportToolbar";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

type Kelas = {
  id: number;
  nama_kelas: string;
  tingkat: "X" | "XI" | "XII";
  jurusan_id: number;
  nama_jurusan: string;
  kode_jurusan?: string;
  tahun_ajaran_id: number;
  tahun_ajaran?: string;
  wali_kelas_id?: number | null;
  wali_kelas_nama?: string;
  jumlah_siswa?: number;
};

type JurusanOption = {
  id: number;
  kode_jurusan: string;
  nama_jurusan: string;
};

type GuruOption = {
  id: number;
  nama_lengkap: string;
};

export default function KelasPage() {
  const [data, setData] = useState<Kelas[]>([]);
  const [jurusanList, setJurusanList] = useState<JurusanOption[]>([]);
  const [guruList, setGuruList] = useState<GuruOption[]>([]);
  
  // Filter & Navigasi Terstruktur
  const [selectedJurusanId, setSelectedJurusanId] = useState<string>("all");
  const [selectedTingkat, setSelectedTingkat] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"card" | "table">("card");

  // Form State
  const [form, setForm] = useState({
    nama_kelas: "",
    tingkat: "X" as "X" | "XI" | "XII",
    jurusan_id: "",
    nomor_rombel: "1",
    wali_kelas_id: "",
    tahun_ajaran_id: "1",
  });
  const [isManualName, setIsManualName] = useState(false);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState<{ id: number; namaKelas: string } | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const loadData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${localStorage.getItem("token") || ""}` };
      const [kelasRes, jurusanRes, guruRes] = await Promise.all([
        fetch(`${API_URL}/api/kelas`, { headers }),
        fetch(`${API_URL}/api/jurusan`, { headers }),
        fetch(`${API_URL}/api/guru`, { headers }).catch(() => null),
      ]);

      const kelasJson = await kelasRes.json();
      const jurusanJson = await jurusanRes.json();
      let guruJson: GuruOption[] = [];
      if (guruRes && guruRes.ok) {
        guruJson = await guruRes.json();
      }

      setData(Array.isArray(kelasJson) ? kelasJson : []);
      setJurusanList(Array.isArray(jurusanJson) ? jurusanJson : []);
      setGuruList(Array.isArray(guruJson) ? guruJson : []);
    } catch (e) {
      console.error(e);
      setError("Gagal memuat data kelas");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  // Update auto generated nama_kelas jika bukan mode manual edit
  useEffect(() => {
    if (!isManualName && form.jurusan_id) {
      const selectedJur = jurusanList.find((j) => String(j.id) === String(form.jurusan_id));
      const code = selectedJur ? selectedJur.kode_jurusan : "";
      const generated = `${form.tingkat} ${code} ${form.nomor_rombel}`.trim();
      setForm((prev) => ({ ...prev, nama_kelas: generated }));
    }
  }, [form.tingkat, form.jurusan_id, form.nomor_rombel, isManualName, jurusanList]);

  // Fungsi pencari nomor rombel berikutnya secara otomatis
  const getNextRombelNumber = (jurId: string | number, tk: string): string => {
    if (!jurId) return "1";

    // 1. Ambil semua kelas pada jurusan dan tingkat yang sama
    const filtered = data.filter(
      (k) => String(k.jurusan_id) === String(jurId) && k.tingkat === tk
    );

    if (filtered.length === 0) return "1";

    // 2. Ambil angka rombel dari akhir nama kelas (contoh: "X PPLG 1" -> 1, "X PPLG 2" -> 2)
    const numbers = filtered
      .map((k) => {
        const parts = k.nama_kelas.trim().split(" ");
        const last = parts[parts.length - 1];
        const parsed = parseInt(last, 10);
        return isNaN(parsed) ? 0 : parsed;
      })
      .filter((n) => n > 0);

    if (numbers.length === 0) return String(filtered.length + 1);

    // 3. Cari angka rombel tertinggi lalu tambah 1
    const maxNumber = Math.max(...numbers);
    return String(maxNumber + 1);
  };

  const handleJurusanChange = (newJurId: string) => {
    if (!editingId && !isManualName) {
      const nextRombel = getNextRombelNumber(newJurId, form.tingkat);
      const selectedJur = jurusanList.find((j) => String(j.id) === String(newJurId));
      const code = selectedJur ? selectedJur.kode_jurusan : "";
      const generated = `${form.tingkat} ${code} ${nextRombel}`.trim();
      setForm((prev) => ({
        ...prev,
        jurusan_id: newJurId,
        nomor_rombel: nextRombel,
        nama_kelas: generated,
      }));
    } else {
      setForm((prev) => ({ ...prev, jurusan_id: newJurId }));
    }
  };

  const handleTingkatChange = (newTingkat: "X" | "XI" | "XII") => {
    if (!editingId && !isManualName) {
      const nextRombel = getNextRombelNumber(form.jurusan_id, newTingkat);
      const selectedJur = jurusanList.find((j) => String(j.id) === String(form.jurusan_id));
      const code = selectedJur ? selectedJur.kode_jurusan : "";
      const generated = `${newTingkat} ${code} ${nextRombel}`.trim();
      setForm((prev) => ({
        ...prev,
        tingkat: newTingkat,
        nomor_rombel: nextRombel,
        nama_kelas: generated,
      }));
    } else {
      setForm((prev) => ({ ...prev, tingkat: newTingkat }));
    }
  };

  const openCreate = (defaultJurusanId?: number, defaultTingkat?: "X" | "XI" | "XII") => {
    const jurId = defaultJurusanId ? String(defaultJurusanId) : jurusanList[0]?.id ? String(jurusanList[0].id) : "";
    const tk = defaultTingkat || (selectedTingkat !== "all" ? (selectedTingkat as "X" | "XI" | "XII") : "X");
    
    // Hitung nomor rombel berikutnya secara otomatis
    const nextRombel = getNextRombelNumber(jurId, tk);

    const selectedJur = jurusanList.find((j) => String(j.id) === String(jurId));
    const code = selectedJur ? selectedJur.kode_jurusan : "";
    const defaultNama = `${tk} ${code} ${nextRombel}`.trim();

    setForm({
      nama_kelas: defaultNama,
      tingkat: tk,
      jurusan_id: jurId,
      nomor_rombel: nextRombel,
      wali_kelas_id: "",
      tahun_ajaran_id: "1",
    });
    setIsManualName(false);
    setEditingId(null);
    setError("");
    setIsOpen(true);
  };

  const openEdit = (item: Kelas) => {
    // Coba tebak nomor rombel dari nama_kelas terakhir
    const parts = item.nama_kelas.trim().split(" ");
    const lastPart = parts[parts.length - 1];
    const rombel = !isNaN(Number(lastPart)) ? lastPart : "1";

    setForm({
      nama_kelas: item.nama_kelas,
      tingkat: item.tingkat,
      jurusan_id: String(item.jurusan_id),
      nomor_rombel: rombel,
      wali_kelas_id: item.wali_kelas_id ? String(item.wali_kelas_id) : "",
      tahun_ajaran_id: String(item.tahun_ajaran_id || "1"),
    });
    setIsManualName(true); // Biarkan nama aslinya saat edit
    setEditingId(item.id);
    setError("");
    setIsOpen(true);
  };

  // Cek apakah nama kelas saat ini duplikat
  const isDuplicateName = useMemo(() => {
    if (!form.nama_kelas.trim()) return false;
    return data.some(
      (k) =>
        k.id !== editingId &&
        k.nama_kelas.trim().toLowerCase() === form.nama_kelas.trim().toLowerCase()
    );
  }, [data, form.nama_kelas, editingId]);

  // Daftar nomor rombel yang SUDAH digunakan pada jurusan dan tingkat ini
  const usedRombels = useMemo(() => {
    if (!form.jurusan_id) return new Set<string>();
    const filtered = data.filter(
      (k) =>
        String(k.jurusan_id) === String(form.jurusan_id) &&
        k.tingkat === form.tingkat &&
        k.id !== editingId
    );
    return new Set(
      filtered.map((k) => {
        const parts = k.nama_kelas.trim().split(" ");
        return parts[parts.length - 1];
      })
    );
  }, [data, form.jurusan_id, form.tingkat, editingId]);

  // Map guru yang sudah menjadi walas di kelas: guru_id -> nama_kelas
  const assignedWalasMap = useMemo(() => {
    const map = new Map<number, string>();
    data.forEach((k) => {
      if (k.wali_kelas_id) {
        map.set(k.wali_kelas_id, k.nama_kelas);
      }
    });
    return map;
  }, [data]);

  // Cek apakah guru yang dipilih sedang memegang kelas lain
  const isWalasConflict = useMemo(() => {
    if (!form.wali_kelas_id) return false;
    const selectedGuruId = Number(form.wali_kelas_id);
    const assignedKelas = assignedWalasMap.get(selectedGuruId);
    if (!assignedKelas) return false;
    const isCurrentKelasWalas = editingId
      ? data.find((k) => k.id === editingId)?.wali_kelas_id === selectedGuruId
      : false;
    return !isCurrentKelasWalas;
  }, [form.wali_kelas_id, assignedWalasMap, data, editingId]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isDuplicateName) {
      setError(`Kelas "${form.nama_kelas}" sudah terdaftar. Nomor rombel tidak boleh duplikat.`);
      return;
    }
    if (isWalasConflict) {
      const assignedKelas = assignedWalasMap.get(Number(form.wali_kelas_id));
      setError(`Guru yang dipilih sudah menjadi wali kelas di ${assignedKelas}. Satu guru hanya dapat menjadi walas di 1 kelas.`);
      return;
    }

    const url = editingId ? `${API_URL}/api/kelas/${editingId}` : `${API_URL}/api/kelas`;
    const method = editingId ? "PUT" : "POST";

    try {
      const payload: any = {
        nama_kelas: form.nama_kelas,
        tingkat: form.tingkat,
        jurusan_id: Number(form.jurusan_id),
        tahun_ajaran_id: Number(form.tahun_ajaran_id) || 1,
      };

      if (form.wali_kelas_id) {
        payload.wali_kelas_id = Number(form.wali_kelas_id);
      }

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || "Gagal menyimpan data kelas");
      }

      setMessage(editingId ? "Rombel kelas berhasil diubah" : "Rombel kelas baru berhasil ditambahkan");
      setTimeout(() => setMessage(""), 3500);
      setIsOpen(false);
      loadData();
    } catch (err: any) {
      setError(err.message || "Terjadi kesalahan saat menyimpan data");
    }
  };

  const remove = (id: number, namaKelas: string) => {
    setDeleteTarget({ id, namaKelas });
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setIsDeleting(true);
      const res = await fetch(`${API_URL}/api/kelas/${deleteTarget.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
      });
      if (!res.ok) {
        const errText = await res.text();
        throw new Error(errText || "Gagal menghapus data kelas");
      }
      setMessage(`Kelas ${deleteTarget.namaKelas} berhasil dihapus`);
      setTimeout(() => setMessage(""), 3500);
      setDeleteTarget(null);
      loadData();
    } catch (e: any) {
      setError(e.message || "Gagal menghapus kelas");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  // Kalkulasi Statistik Keseluruhan
  const stats = useMemo(() => {
    const totalKelas = data.length;
    const totalSiswa = data.reduce((acc, curr) => acc + (curr.jumlah_siswa || 0), 0);
    const perTingkat = {
      X: data.filter((k) => k.tingkat === "X").length,
      XI: data.filter((k) => k.tingkat === "XI").length,
      XII: data.filter((k) => k.tingkat === "XII").length,
    };
    return { totalKelas, totalSiswa, perTingkat };
  }, [data]);

  // Data Terstruktur Berdasarkan Jurusan & Angkatan / Tingkat
  const structuredData = useMemo(() => {
    return jurusanList
      .filter((jur) => selectedJurusanId === "all" || String(jur.id) === selectedJurusanId)
      .map((jur) => {
        const kelasInJurusan = data.filter((k) => k.jurusan_id === jur.id);
        const tingkatGroups: Record<"X" | "XI" | "XII", Kelas[]> = {
          X: kelasInJurusan.filter(
            (k) =>
              k.tingkat === "X" &&
              (selectedTingkat === "all" || selectedTingkat === "X") &&
              (searchQuery === "" || k.nama_kelas.toLowerCase().includes(searchQuery.toLowerCase()))
          ),
          XI: kelasInJurusan.filter(
            (k) =>
              k.tingkat === "XI" &&
              (selectedTingkat === "all" || selectedTingkat === "XI") &&
              (searchQuery === "" || k.nama_kelas.toLowerCase().includes(searchQuery.toLowerCase()))
          ),
          XII: kelasInJurusan.filter(
            (k) =>
              k.tingkat === "XII" &&
              (selectedTingkat === "all" || selectedTingkat === "XII") &&
              (searchQuery === "" || k.nama_kelas.toLowerCase().includes(searchQuery.toLowerCase()))
          ),
        };

        const totalInJurusan = tingkatGroups.X.length + tingkatGroups.XI.length + tingkatGroups.XII.length;
        const totalSiswaJurusan = [...tingkatGroups.X, ...tingkatGroups.XI, ...tingkatGroups.XII].reduce(
          (sum, k) => sum + (k.jumlah_siswa || 0),
          0
        );

        return {
          jurusan: jur,
          tingkatGroups,
          totalInJurusan,
          totalSiswaJurusan,
        };
      })
      .filter((group) => {
        // Jika sedang mencari kata kunci, sembunyikan jurusan yang tidak ada kelas yang cocok
        if (searchQuery.trim() !== "") {
          return group.totalInJurusan > 0;
        }
        return true;
      });
  }, [jurusanList, data, selectedJurusanId, selectedTingkat, searchQuery]);

  return (
    <div className="bg-app min-h-screen p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header Utama */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-surface p-6 rounded-2xl shadow-sm border border-line/80">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-1 text-xs font-bold uppercase tracking-wider rounded-md bg-primary-soft text-primary-text">
              Manajemen Rombel
            </span>
            <span className="text-ink-subtle text-xs">/</span>
            <span className="text-xs text-ink-muted font-medium">Struktur Akademik</span>
          </div>
          <h1 className="text-2xl font-black text-ink-strong mt-1 tracking-tight">
            Data Kelas & Rombongan Belajar
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted mt-1">
            Pengelolaan rombel kelas terstruktur per jurusan dan per angkatan (Tingkat X, XI, XII).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <ExcelImportToolbar
            entityLabel="Kelas"
            templateConfig={{
              fileName: "template_import_kelas.xlsx",
              sheetName: "Kelas",
              columns: [
                { key: "nama_kelas", label: "Nama Kelas", required: true, description: "Nama rombel lengkap (unik)", example: "X RPL 1" },
                { key: "tingkat", label: "Tingkat", required: true, description: "X, XI, atau XII", example: "X" },
                { key: "kode_jurusan", label: "Kode Jurusan", required: true, description: "Kode atau nama jurusan terdaftar", example: jurusanList[0]?.kode_jurusan || "RPL" },
                { key: "wali_kelas", label: "Wali Kelas", description: "Opsional: nama lengkap guru wali kelas", example: guruList[0]?.nama_lengkap || "" },
                { key: "tahun_ajaran_id", label: "ID Tahun Ajaran", description: "Opsional (default: 1)", example: "1" },
              ],
              referenceNotes: [
                { title: "Kode Jurusan", values: jurusanList.map((j) => `${j.kode_jurusan} (${j.nama_jurusan})`) },
                { title: "Nama Guru", values: guruList.map((g) => g.nama_lengkap) },
              ],
            }}
            mapAndValidateRow={(raw) => {
              const namaKelas = raw.nama_kelas || "";
              const tingkat = (raw.tingkat || "").toUpperCase();
              const jurInput = (raw.kode_jurusan || raw.jurusan || "").toLowerCase();
              const summary = `${namaKelas || "(Tanpa Nama)"} (${tingkat || "-"})`;

              if (!namaKelas) {
                return { ok: false, summary, error: "nama_kelas wajib diisi" };
              }
              if (tingkat !== "X" && tingkat !== "XI" && tingkat !== "XII") {
                return { ok: false, summary, error: "tingkat wajib X, XI, atau XII" };
              }

              const matchedJur = jurusanList.find(
                (j) =>
                  j.kode_jurusan.toLowerCase() === jurInput ||
                  j.nama_jurusan.toLowerCase() === jurInput
              );
              if (!matchedJur) {
                return { ok: false, summary, error: `Jurusan "${raw.kode_jurusan || ""}" tidak ditemukan` };
              }

              let waliId: number | null = null;
              if (raw.wali_kelas) {
                const guruMatch = guruList.find(
                  (g) => g.nama_lengkap.toLowerCase() === raw.wali_kelas.toLowerCase()
                );
                if (!guruMatch) {
                  return { ok: false, summary, error: `Guru wali kelas "${raw.wali_kelas}" tidak ditemukan` };
                }
                waliId = guruMatch.id;
              }

              return {
                ok: true,
                summary,
                payload: {
                  nama_kelas: namaKelas,
                  tingkat: tingkat as "X" | "XI" | "XII",
                  jurusan_id: matchedJur.id,
                  tahun_ajaran_id: Number(raw.tahun_ajaran_id || 1) || 1,
                  wali_kelas_id: waliId,
                },
              };
            }}
            submitRow={async (payload) => {
              const res = await fetch(`${API_URL}/api/kelas`, {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
                },
                body: JSON.stringify(payload),
              });
              if (!res.ok) {
                const text = await res.text();
                throw new Error(text || "Gagal menyimpan kelas");
              }
            }}
            onCompleted={(count) => {
              setMessage(`${count} rombel kelas berhasil diimpor`);
              setTimeout(() => setMessage(""), 3500);
              loadData();
            }}
          />
          <button
            onClick={() => openCreate()}
            className="bg-primary hover:bg-primary-hover text-on-primary px-5 py-2.5 rounded-xl text-sm font-semibold transition flex items-center gap-2 shadow-sm shadow-primary-soft-strong/10 active:scale-95 cursor-pointer"
          >
            <span className="text-lg leading-none">+</span>
            <span>Tambah Rombel Kelas</span>
          </button>
        </div>
      </div>

      {/* Ringkasan Statistik */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        <div className="bg-surface p-4 rounded-xl border border-line/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-primary-soft flex items-center justify-center text-primary-text font-bold text-lg">
            🏢
          </div>
          <div>
            <div className="text-xs font-semibold text-ink-subtle uppercase tracking-wider">Total Rombel</div>
            <div className="text-xl font-black text-ink-strong">{stats.totalKelas} <span className="text-xs font-normal text-ink-subtle">Kelas</span></div>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-line/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-success-soft flex items-center justify-center text-success-bright font-bold text-lg">
            👥
          </div>
          <div>
            <div className="text-xs font-semibold text-ink-subtle uppercase tracking-wider">Total Siswa</div>
            <div className="text-xl font-black text-ink-strong">{stats.totalSiswa} <span className="text-xs font-normal text-ink-subtle">Siswa</span></div>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-line/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-accent-indigo-soft flex items-center justify-center text-accent-indigo font-bold text-sm">
            X
          </div>
          <div>
            <div className="text-xs font-semibold text-ink-subtle uppercase tracking-wider">Tingkat X</div>
            <div className="text-xl font-black text-accent-indigo">{stats.perTingkat.X} <span className="text-xs font-normal text-ink-subtle">Rombel</span></div>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-line/80 shadow-xs flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-lg bg-warning-soft flex items-center justify-center text-warning-bright font-bold text-sm">
            XI
          </div>
          <div>
            <div className="text-xs font-semibold text-ink-subtle uppercase tracking-wider">Tingkat XI</div>
            <div className="text-xl font-black text-warning">{stats.perTingkat.XI} <span className="text-xs font-normal text-ink-subtle">Rombel</span></div>
          </div>
        </div>

        <div className="bg-surface p-4 rounded-xl border border-line/80 shadow-xs flex items-center gap-3.5 col-span-2 sm:col-span-1">
          <div className="w-11 h-11 rounded-lg bg-danger-soft flex items-center justify-center text-danger font-bold text-sm">
            XII
          </div>
          <div>
            <div className="text-xs font-semibold text-ink-subtle uppercase tracking-wider">Tingkat XII</div>
            <div className="text-xl font-black text-accent-rose">{stats.perTingkat.XII} <span className="text-xs font-normal text-ink-subtle">Rombel</span></div>
          </div>
        </div>
      </div>

      {/* Pesan Notifikasi Sukses */}
      {message && (
        <div className="p-3.5 bg-success-soft text-success-strong rounded-xl border border-success-border text-sm font-medium flex items-center gap-2 animate-in fade-in duration-200 shadow-xs">
          <span className="text-success-bright font-bold">✓</span>
          <span>{message}</span>
        </div>
      )}

      {/* Filter Bar Navigasi Terstruktur */}
      <div className="bg-surface p-4 rounded-2xl border border-line/80 shadow-xs space-y-3.5">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          {/* Tabs Filter Jurusan */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 lg:pb-0 scrollbar-none">
            <span className="text-xs font-bold text-ink-subtle uppercase tracking-wider mr-1 shrink-0">
              Jurusan:
            </span>
            <button
              onClick={() => setSelectedJurusanId("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                selectedJurusanId === "all"
                  ? "bg-primary text-on-primary shadow-xs"
                  : "bg-surface-muted text-ink-secondary hover:bg-line hover:text-ink"
              }`}
            >
              Semua Jurusan ({jurusanList.length})
            </button>
            {jurusanList.map((jur) => {
              const count = data.filter((k) => k.jurusan_id === jur.id).length;
              return (
                <button
                  key={jur.id}
                  onClick={() => setSelectedJurusanId(String(jur.id))}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap transition cursor-pointer ${
                    selectedJurusanId === String(jur.id)
                      ? "bg-primary text-on-primary shadow-xs"
                      : "bg-surface-muted text-ink-secondary hover:bg-line hover:text-ink"
                  }`}
                >
                  {jur.kode_jurusan} ({count})
                </button>
              );
            })}
          </div>

          {/* Mode Tampilan (Card vs Table) */}
          <div className="flex items-center gap-1 bg-surface-muted p-1 rounded-lg shrink-0 self-start lg:self-auto">
            <button
              onClick={() => setViewMode("card")}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                viewMode === "card" ? "bg-surface text-primary-text shadow-xs" : "text-ink-muted hover:text-ink"
              }`}
            >
              ⊞ Grid Rombel
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`px-2.5 py-1 rounded text-xs font-semibold transition cursor-pointer ${
                viewMode === "table" ? "bg-surface text-primary-text shadow-xs" : "text-ink-muted hover:text-ink"
              }`}
            >
              ☰ Tabel List
            </button>
          </div>
        </div>

        <div className="pt-3 border-t border-line-subtle flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {/* Tabs Filter Tingkat / Angkatan */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-ink-subtle uppercase tracking-wider mr-1">
              Angkatan:
            </span>
            {(["all", "X", "XI", "XII"] as const).map((tk) => (
              <button
                key={tk}
                onClick={() => setSelectedTingkat(tk)}
                className={`px-2.5 py-1 rounded-md text-xs font-bold transition cursor-pointer ${
                  selectedTingkat === tk
                    ? "bg-primary-deep text-on-primary"
                    : "bg-surface-muted text-ink-secondary hover:bg-line"
                }`}
              >
                {tk === "all" ? "Semua Tingkat" : `Kelas ${tk}`}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative w-full sm:w-64">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari rombel kelas..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-app border border-line rounded-lg focus:outline-none focus:bg-surface focus:border-primary focus:ring-1 focus:ring-primary"
            />
            <span className="absolute left-2.5 top-2 text-ink-subtle text-xs">🔍</span>
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="absolute right-2.5 top-1.5 text-ink-subtle hover:text-ink-secondary text-xs"
              >
                ✕
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Konten Terstruktur Berdasarkan Jurusan & Angkatan */}
      {loading ? (
        <div className="bg-surface rounded-2xl border border-line/80 p-12 text-center text-ink-subtle text-sm">
          <div className="animate-spin w-8 h-8 border-3 border-primary border-t-transparent rounded-full mx-auto mb-3"></div>
          Memuat susunan data rombel kelas...
        </div>
      ) : structuredData.length === 0 ? (
        <div className="bg-surface rounded-2xl border border-line/80 p-12 text-center text-ink-muted">
          <div className="text-3xl mb-2">📂</div>
          <p className="font-semibold text-ink-body">Tidak ada rombel kelas yang ditemukan</p>
          <p className="text-xs text-ink-subtle mt-1">Coba sesuaikan filter jurusan, angkatan, atau kata kunci pencarian Anda.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {structuredData.map(({ jurusan, tingkatGroups, totalInJurusan, totalSiswaJurusan }) => (
            <div
              key={jurusan.id}
              className="bg-surface rounded-2xl border border-line/80 shadow-xs overflow-hidden"
            >
              {/* Header Kartu Jurusan */}
              <div className="p-5 bg-gradient-to-r from-app to-surface border-b border-line/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary text-on-primary flex items-center justify-center font-black text-sm shadow-xs">
                    {jurusan.kode_jurusan}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-ink-strong">{jurusan.nama_jurusan}</h2>
                      <span className="text-xs font-semibold px-2 py-0.5 rounded bg-primary-soft text-primary-text border border-on-primary-muted">
                        {jurusan.kode_jurusan}
                      </span>
                    </div>
                    <p className="text-xs text-ink-subtle mt-0.5">
                      Total {totalInJurusan} Rombongan Belajar • {totalSiswaJurusan} Siswa Terdaftar
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={() => openCreate(jurusan.id)}
                    className="text-xs font-semibold bg-primary-soft text-primary-text hover:bg-primary hover:text-on-primary px-3 py-1.5 rounded-lg border border-primary-border/80 transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <span>+</span> Tambah Rombel di {jurusan.kode_jurusan}
                  </button>
                </div>
              </div>

              {/* Kelompok Per Angkatan (X, XI, XII) */}
              <div className="p-5 space-y-6">
                {(["X", "XI", "XII"] as const)
                  .filter((tk) => selectedTingkat === "all" || selectedTingkat === tk)
                  .map((tk) => {
                    const kelasList = tingkatGroups[tk];
                    return (
                      <div key={tk} className="space-y-3">
                        <div className="flex items-center justify-between border-b border-line-subtle pb-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs font-black px-2 py-0.5 rounded text-on-primary ${
                                tk === "X"
                                  ? "bg-accent-indigo"
                                  : tk === "XI"
                                  ? "bg-warning-bright"
                                  : "bg-danger"
                              }`}
                            >
                              Tingkat {tk}
                            </span>
                            <span className="text-xs font-semibold text-ink-secondary">
                              Angkatan {tk} ({kelasList.length} Rombel)
                            </span>
                          </div>
                          <button
                            onClick={() => openCreate(jurusan.id, tk)}
                            className="text-[11px] font-medium text-info hover:text-primary-text hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            <span>+ Tambah Rombel {tk}</span>
                          </button>
                        </div>

                        {kelasList.length === 0 ? (
                          <div className="p-4 rounded-xl border border-dashed border-line bg-app/60 text-center">
                            <p className="text-xs text-ink-subtle">
                              Belum ada rombel kelas untuk Tingkat {tk} di jurusan ini.
                            </p>
                            <button
                              onClick={() => openCreate(jurusan.id, tk)}
                              className="mt-1 text-xs text-primary-text font-semibold hover:underline cursor-pointer"
                            >
                              + Buat rombel pertama
                            </button>
                          </div>
                        ) : viewMode === "card" ? (
                          /* Tampilan Grid Kartu Rombel */
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                            {kelasList.map((k) => (
                              <div
                                key={k.id}
                                className="group bg-surface rounded-xl border border-line p-4 hover:shadow-md hover:border-primary-border transition duration-150 relative flex flex-col justify-between"
                              >
                                <div>
                                  <div className="flex items-start justify-between gap-2 mb-2">
                                    <div className="text-base font-black text-ink-strong group-hover:text-primary-text transition">
                                      {k.nama_kelas}
                                    </div>
                                    <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-surface-muted text-ink-secondary">
                                      {k.tingkat}
                                    </span>
                                  </div>

                                  <div className="space-y-1.5 text-xs text-ink-muted mb-4">
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-ink-subtle">👥</span>
                                      <span>
                                        <strong className="text-ink-body">{k.jumlah_siswa || 0}</strong> Siswa
                                      </span>
                                    </div>
                                    <div className="flex items-center gap-1.5 truncate" title={k.wali_kelas_nama || "Belum ada wali kelas"}>
                                      <span className="text-ink-subtle">👨‍🏫</span>
                                      <span className="truncate">
                                        Wali: {k.wali_kelas_nama || <em className="text-ink-subtle">Belum diset</em>}
                                      </span>
                                    </div>
                                    {k.tahun_ajaran && (
                                      <div className="text-[11px] text-ink-subtle">
                                        TA: {k.tahun_ajaran}
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <div className="pt-3 border-t border-line-subtle flex items-center justify-end gap-2">
                                  <button
                                    onClick={() => openEdit(k)}
                                    className="px-2.5 py-1 text-xs font-semibold rounded-md bg-primary-soft text-primary-text hover:bg-on-primary-muted transition cursor-pointer"
                                  >
                                    Edit
                                  </button>
                                  <button
                                    onClick={() => remove(k.id, k.nama_kelas)}
                                    className="px-2.5 py-1 text-xs font-semibold rounded-md bg-danger-soft text-danger hover:bg-danger-soft-strong transition cursor-pointer"
                                  >
                                    Hapus
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          /* Tampilan Tabel Ringkas */
                          <div className="overflow-x-auto rounded-xl border border-line">
                            <table className="w-full text-left border-collapse text-xs">
                              <thead>
                                <tr className="bg-app border-b border-line text-ink-muted font-semibold uppercase">
                                  <th className="p-3">Nama Rombel</th>
                                  <th className="p-3">Tingkat</th>
                                  <th className="p-3">Wali Kelas</th>
                                  <th className="p-3 text-center">Jumlah Siswa</th>
                                  <th className="p-3 text-right">Aksi</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-line-subtle">
                                {kelasList.map((k) => (
                                  <tr key={k.id} className="hover:bg-app/80 transition">
                                    <td className="p-3 font-bold text-ink">{k.nama_kelas}</td>
                                    <td className="p-3">
                                      <span className="inline-block px-2 py-0.5 rounded text-[10px] font-bold bg-surface-muted text-ink-body">
                                        {k.tingkat}
                                      </span>
                                    </td>
                                    <td className="p-3 text-ink-secondary">
                                      {k.wali_kelas_nama || <span className="text-ink-subtle italic">Belum diset</span>}
                                    </td>
                                    <td className="p-3 text-center font-bold text-ink-body">
                                      {k.jumlah_siswa || 0}
                                    </td>
                                    <td className="p-3 text-right space-x-2">
                                      <button
                                        onClick={() => openEdit(k)}
                                        className="text-info hover:text-primary-text font-semibold cursor-pointer"
                                      >
                                        Edit
                                      </button>
                                      <button
                                        onClick={() => remove(k.id, k.nama_kelas)}
                                        className="text-danger hover:text-danger-strong font-semibold cursor-pointer"
                                      >
                                        Hapus
                                      </button>
                                    </td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal Form Tambah / Edit Rombel Kelas */}
      {isOpen && (
        <div className="fixed inset-0 bg-overlay/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-in fade-in duration-150">
          <form
            onSubmit={save}
            className="bg-surface p-6 sm:p-7 rounded-2xl w-full max-w-lg shadow-2xl border border-line-subtle animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-center justify-between border-b border-line-subtle pb-4 mb-5">
              <div>
                <h2 className="text-lg font-bold text-ink-strong">
                  {editingId ? "Edit Rombel Kelas" : "Tambah Rombel Kelas Baru"}
                </h2>
                <p className="text-xs text-ink-subtle mt-0.5">
                  Isi informasi rombongan belajar secara terstruktur
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="w-8 h-8 rounded-lg bg-surface-muted hover:bg-line text-ink-muted flex items-center justify-center text-sm font-bold transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 bg-danger-soft text-danger-strong rounded-xl border border-danger-border text-xs font-medium">
                {error}
              </div>
            )}

            <div className="space-y-4">
              {/* Jurusan & Tingkat Berdampingan */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink-body mb-1.5 uppercase tracking-wider">
                    Jurusan *
                  </label>
                  <select
                    className="w-full border border-line-strong p-2.5 rounded-xl outline-none focus:border-primary bg-surface text-xs font-semibold"
                    value={form.jurusan_id}
                    onChange={(e) => handleJurusanChange(e.target.value)}
                    required
                  >
                    <option value="">-- Pilih Jurusan --</option>
                    {jurusanList.map((j) => (
                      <option key={j.id} value={j.id}>
                        {j.kode_jurusan} ({j.nama_jurusan})
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink-body mb-1.5 uppercase tracking-wider">
                    Angkatan / Tingkat *
                  </label>
                  <select
                    className="w-full border border-line-strong p-2.5 rounded-xl outline-none focus:border-primary bg-surface text-xs font-semibold"
                    value={form.tingkat}
                    onChange={(e) => handleTingkatChange(e.target.value as "X" | "XI" | "XII")}
                    required
                  >
                    <option value="X">Tingkat X (Kelas 10)</option>
                    <option value="XI">Tingkat XI (Kelas 11)</option>
                    <option value="XII">Tingkat XII (Kelas 12)</option>
                  </select>
                </div>
              </div>

              {/* Rombel Index & Generator */}
              <div className="p-3.5 bg-app rounded-xl border border-line/80 space-y-2.5">
                <div className="flex items-center justify-between flex-wrap gap-2">
                  <div className="flex items-center gap-2">
                    <label className="text-xs font-bold text-ink-body uppercase tracking-wider">
                      Nomor Rombel Ke-
                    </label>
                    {!editingId && (
                      <span className="text-[10px] font-semibold px-2 py-0.5 bg-primary-soft text-primary-text border border-primary-border rounded-md">
                        Otomatis terhitung: {form.nomor_rombel}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-1 flex-wrap justify-end">
                    {Array.from(
                      { length: Math.max(5, Number(form.nomor_rombel) || 1) },
                      (_, i) => i + 1
                    ).map((num) => {
                      const isUsed = usedRombels.has(String(num));
                      const isSelected = form.nomor_rombel === String(num);

                      return (
                        <button
                          type="button"
                          key={num}
                          disabled={isUsed && !editingId}
                          onClick={() => {
                            if (!isUsed || editingId) {
                              setForm((prev) => ({ ...prev, nomor_rombel: String(num) }));
                              setIsManualName(false);
                            }
                          }}
                          title={
                            isUsed
                              ? `Rombel ke-${num} sudah terdaftar (tidak boleh duplikat)`
                              : `Pilih rombel ke-${num}`
                          }
                          className={`w-7 h-7 rounded-lg text-xs font-bold transition flex items-center justify-center ${
                            isSelected
                              ? "bg-primary text-on-primary shadow-xs"
                              : isUsed && !editingId
                              ? "bg-surface-muted text-ink-subtle border border-line cursor-not-allowed opacity-50 line-through"
                              : "bg-surface text-ink-secondary border border-line hover:bg-surface-muted cursor-pointer"
                          }`}
                        >
                          {num}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="text-xs font-bold text-ink-body uppercase tracking-wider">
                      Nama Kelas (Label Resmi) *
                    </label>
                    <button
                      type="button"
                      onClick={() => setIsManualName(!isManualName)}
                      className="text-[10px] text-info hover:underline cursor-pointer"
                    >
                      {isManualName ? "Gunakan Penamaan Otomatis" : "Ubah Format Manual"}
                    </button>
                  </div>
                  <input
                    type="text"
                    className={`w-full border p-2.5 rounded-xl outline-none text-sm font-bold bg-surface transition ${
                      isDuplicateName
                        ? "border-danger focus:border-danger focus:ring-1 focus:ring-danger text-danger-strong bg-danger-soft/20"
                        : "border-line-strong focus:border-primary focus:ring-1 focus:ring-primary text-ink-strong"
                    }`}
                    value={form.nama_kelas}
                    onChange={(e) => {
                      setIsManualName(true);
                      setForm({ ...form, nama_kelas: e.target.value });
                    }}
                    placeholder="Contoh: X PPLG 1"
                    required
                  />
                  {isDuplicateName ? (
                    <div className="mt-2 p-2.5 bg-danger-soft text-danger-strong rounded-lg border border-danger-border text-xs font-medium flex items-center gap-1.5 animate-in fade-in duration-100">
                      <span>⚠️</span>
                      <span>
                        Kelas <strong>{form.nama_kelas}</strong> sudah terdaftar di sistem. Nomor rombel tidak boleh duplikat.
                      </span>
                    </div>
                  ) : (
                    <p className="text-[11px] text-ink-subtle mt-1">
                      Format standar: <strong>[Tingkat] [Kode Jurusan] [Nomor Rombel]</strong>
                    </p>
                  )}
                </div>
              </div>

              {/* Wali Kelas Opsional */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-ink-body uppercase tracking-wider">
                    Wali Kelas (Opsional)
                  </label>
                  <span className="text-[10px] text-ink-muted font-medium">
                    1 guru hanya dapat menjadi walas di 1 kelas
                  </span>
                </div>
                <select
                  className={`w-full border p-2.5 rounded-xl outline-none text-xs transition ${
                    isWalasConflict
                      ? "border-danger bg-danger-soft/20 text-danger-strong focus:border-danger"
                      : "border-line-strong focus:border-primary bg-surface"
                  }`}
                  value={form.wali_kelas_id}
                  onChange={(e) => setForm({ ...form, wali_kelas_id: e.target.value })}
                >
                  <option value="">-- Belum Ditentukan (Kosongkan) --</option>
                  {guruList.map((g) => {
                    const assignedKelas = assignedWalasMap.get(g.id);
                    const isCurrentKelasWalas = editingId
                      ? data.find((k) => k.id === editingId)?.wali_kelas_id === g.id
                      : false;
                    const isUnavailable = assignedKelas && !isCurrentKelasWalas;

                    return (
                      <option
                        key={g.id}
                        value={g.id}
                        disabled={Boolean(isUnavailable)}
                        className={isUnavailable ? "text-ink-subtle bg-surface-muted" : "text-ink font-medium"}
                      >
                        {isUnavailable
                          ? `${g.nama_lengkap} (Sudah Walas di ${assignedKelas} - Tidak Tersedia)`
                          : g.nama_lengkap}
                      </option>
                    );
                  })}
                </select>
                {isWalasConflict && (
                  <p className="mt-1.5 text-xs text-danger font-semibold flex items-center gap-1 animate-in fade-in duration-100">
                    <span>⚠️</span>
                    <span>
                      Guru ini sudah menjadi wali kelas di <strong>{assignedWalasMap.get(Number(form.wali_kelas_id))}</strong>. Pilih guru lain atau kosongkan kelas sebelumnya.
                    </span>
                  </p>
                )}
              </div>
            </div>

            <div className="flex justify-end gap-2.5 mt-6 pt-4 border-t border-line-subtle">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="px-4 py-2 border border-line-strong text-ink-secondary rounded-xl text-xs font-bold hover:bg-app transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isDuplicateName || isWalasConflict}
                className={`px-5 py-2 rounded-xl text-xs font-bold transition shadow-sm ${
                  isDuplicateName || isWalasConflict
                    ? "bg-line-strong text-ink-muted cursor-not-allowed"
                    : "bg-primary hover:bg-primary-hover text-on-primary cursor-pointer"
                }`}
              >
                {editingId ? "Simpan Perubahan" : "Buat Rombel Kelas"}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmModal
        isOpen={deleteTarget !== null}
        title="Hapus Rombel Kelas"
        message={`Apakah Anda yakin ingin menghapus rombel kelas "${deleteTarget?.namaKelas || ""}"?`}
        confirmLabel="Ya, Hapus"
        isLoading={isDeleting}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
