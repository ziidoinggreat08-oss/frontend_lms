"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { ExcelImportToolbar } from "@/components/admin/ExcelImportToolbar";

type Student = { id: number; nis: string; nisn: string; nama_lengkap: string; username: string; email: string; jenis_kelamin: string; tempat_lahir: string; tanggal_lahir: string; no_telepon: string; alamat: string; kelas_id: number; nama_kelas: string; jurusan_id: number; nama_jurusan: string; status: string };
type Department = { id: number; kode_jurusan: string; nama_jurusan: string };
type ClassOption = { id: number; nama_kelas: string };
type StudentForm = Omit<Student, "id" | "nama_kelas" | "nama_jurusan"> & { password: string };

const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
const emptyForm: StudentForm = { nis: "", nisn: "", nama_lengkap: "", username: "", email: "", password: "", jenis_kelamin: "", tempat_lahir: "", tanggal_lahir: "", no_telepon: "", alamat: "", kelas_id: 0, jurusan_id: 0, status: "aktif" };

export default function StudentManagement() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [classes, setClasses] = useState<ClassOption[]>([]);
  const [form, setForm] = useState<StudentForm>(emptyForm);
  const [editing, setEditing] = useState<Student | null>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Student | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const allClassesRef = useRef<Array<{ id: number; nama_kelas: string; jurusan_id: number }>>([]);

  const headers = () => ({ "Content-Type": "application/json", Authorization: `Bearer ${localStorage.getItem("token") || ""}` });
  const update = (field: keyof StudentForm, value: string | number) => setForm((current) => ({ ...current, [field]: value }));

  async function getJSON(path: string) {
    const response = await fetch(`${apiUrl}${path}`, { headers: headers() });
    const data = await response.json();
    if (response.status === 401 || response.status === 403) { router.push("/login"); throw new Error("Sesi admin sudah berakhir"); }
    if (!response.ok) throw new Error(data.message || "Gagal mengambil data");
    return data;
  }

  async function loadInitialData() {
    setLoading(true); setError("");
    try {
      const [studentData, departmentData] = await Promise.all([getJSON("/api/siswa"), getJSON("/api/jurusan")]);
      setStudents(studentData); setDepartments(departmentData);
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal terhubung ke backend"); }
    finally { setLoading(false); }
  }

  async function loadClasses(jurusanID: number) {
    if (!jurusanID) { setClasses([]); return; }
    try { setClasses(await getJSON(`/api/kelas?jurusan_id=${jurusanID}`)); }
    catch (err) { setClasses([]); setError(err instanceof Error ? err.message : "Gagal memuat kelas"); }
  }

  useEffect(() => {
    if (!localStorage.getItem("token") || localStorage.getItem("role") !== "admin") { router.push("/login"); return; }
    void loadInitialData();
  }, [router]);

  const filteredStudents = useMemo(() => students.filter((student) => `${student.nama_lengkap} ${student.nis} ${student.nama_kelas}`.toLowerCase().includes(search.toLowerCase())), [students, search]);
  const selectDepartment = (value: string) => { const id = Number(value); setForm((current) => ({ ...current, jurusan_id: id, kelas_id: 0 })); void loadClasses(id); };
  const startCreate = () => { setEditing(null); setForm(emptyForm); setClasses([]); setShowPassword(false); setError(""); setIsOpen(true); };
  const startEdit = (student: Student) => { setEditing(student); setForm({ ...student, password: "" }); setShowPassword(false); setError(""); setIsOpen(true); void loadClasses(student.jurusan_id); };

  async function save(event: FormEvent) {
    event.preventDefault(); setSaving(true); setError("");
    try {
      const response = await fetch(`${apiUrl}/api/siswa${editing ? `/${editing.id}` : ""}`, { method: editing ? "PUT" : "POST", headers: headers(), body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.message || "Gagal menyimpan siswa");
      setMessage(data.message || "Data siswa berhasil disimpan"); setIsOpen(false); await loadInitialData();
    } catch (err) { setError(err instanceof Error ? err.message : "Gagal menyimpan siswa"); }
    finally { setSaving(false); }
  }

  function remove(student: Student) {
    setDeleteTarget(student);
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setIsDeleting(true);
    try {
      const response = await fetch(`${apiUrl}/api/siswa/${deleteTarget.id}`, { method: "DELETE", headers: headers() });
      const data = await response.json(); if (!response.ok) throw new Error(data.message || "Gagal menghapus siswa");
      setMessage(data.message);
      setDeleteTarget(null);
      await loadInitialData();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Gagal menghapus siswa");
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  }

  async function loadAllClassesForImport() {
    const list = (await getJSON("/api/kelas")) as Array<{
      id: number;
      nama_kelas: string;
      jurusan_id: number;
    }>;
    allClassesRef.current = Array.isArray(list) ? list : [];
  }

  return <main className="min-h-screen bg-app px-5 py-8 text-ink"><div className="mx-auto max-w-7xl"><header className="mb-7 flex items-center justify-between"><div><p className="text-xs font-bold tracking-widest text-info">EDU CLASS - ADMIN</p><h1 className="text-2xl font-bold text-ink-strong">Manajemen Siswa</h1></div><Link href="/admin/dashboard" className="text-sm font-semibold text-ink-strong hover:underline">Kembali ke Dashboard</Link></header><div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row"><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Cari nama, NIS, atau kelas..." className="rounded-lg border border-line-strong px-3 py-2 text-sm" /><div className="flex flex-wrap items-center gap-2"><ExcelImportToolbar<StudentForm> entityLabel="Siswa" templateConfig={async () => { await loadAllClassesForImport(); return { fileName: "template_import_siswa.xlsx", sheetName: "Siswa", columns: [{ key: "nis", label: "NIS", required: true, description: "Nomor Induk Siswa unik", example: "2026001" }, { key: "nisn", label: "NISN", description: "Nomor Induk Siswa Nasional", example: "0081234567" }, { key: "nama_lengkap", label: "Nama Lengkap", required: true, description: "Nama lengkap siswa", example: "Ahmad Fauzan" }, { key: "username", label: "Username", required: true, description: "Username login siswa (unik)", example: "ahmad.fauzan" }, { key: "email", label: "Email", required: true, description: "Email siswa (unik)", example: "ahmad@sekolah.sch.id" }, { key: "password", label: "Password", description: "Kosongkan untuk default admin123", example: "admin123" }, { key: "jenis_kelamin", label: "Jenis Kelamin", required: true, description: "Isi L atau P", example: "L" }, { key: "jurusan", label: "Jurusan", required: true, description: "Kode atau nama jurusan terdaftar", example: departments[0]?.kode_jurusan || "RPL" }, { key: "kelas", label: "Kelas", required: true, description: "Nama kelas terdaftar sesuai jurusan", example: allClassesRef.current[0]?.nama_kelas || "X RPL 1" }, { key: "status", label: "Status", description: "aktif / nonaktif / lulus / keluar (default: aktif)", example: "aktif" }, { key: "tempat_lahir", label: "Tempat Lahir", description: "Kota lahir siswa", example: "Jakarta" }, { key: "tanggal_lahir", label: "Tanggal Lahir", description: "Format YYYY-MM-DD", example: "2009-05-14" }, { key: "no_telepon", label: "No Telepon", description: "Nomor HP aktif", example: "081234567890" }, { key: "alamat", label: "Alamat", description: "Alamat lengkap", example: "Jl. Merdeka No. 10" }], referenceNotes: [{ title: "Kode Jurusan", values: departments.map((d) => `${d.kode_jurusan} (${d.nama_jurusan})`) }, { title: "Nama Kelas", values: allClassesRef.current.map((c) => c.nama_kelas) }] }; }} prepareContext={loadAllClassesForImport} mapAndValidateRow={(raw) => { const nis = raw.nis || ""; const nama = raw.nama_lengkap || ""; const username = raw.username || ""; const email = raw.email || ""; const jk = (raw.jenis_kelamin || "").toUpperCase(); const jurInput = (raw.jurusan || raw.kode_jurusan || raw.nama_jurusan || "").toLowerCase(); const kelasInput = (raw.kelas || raw.nama_kelas || "").toLowerCase(); const summary = `${nama || "(Tanpa Nama)"} (${nis || "-"})`; if (!nis || !nama || !username || !email) return { ok: false, summary, error: "nis, nama_lengkap, username, dan email wajib diisi" }; if (jk !== "L" && jk !== "P") return { ok: false, summary, error: "jenis_kelamin wajib L atau P" }; const matchedDept = departments.find((d) => d.kode_jurusan.toLowerCase() === jurInput || d.nama_jurusan.toLowerCase() === jurInput); if (!matchedDept) return { ok: false, summary, error: `Jurusan "${raw.jurusan || ""}" tidak ditemukan` }; const matchedClass = allClassesRef.current.find((c) => c.nama_kelas.toLowerCase() === kelasInput && c.jurusan_id === matchedDept.id) || allClassesRef.current.find((c) => c.nama_kelas.toLowerCase() === kelasInput); if (!matchedClass) return { ok: false, summary, error: `Kelas "${raw.kelas || ""}" tidak ditemukan` }; return { ok: true, summary, payload: { nis, nisn: raw.nisn || "", nama_lengkap: nama, username, email, password: raw.password || "admin123", jenis_kelamin: jk, tempat_lahir: raw.tempat_lahir || "", tanggal_lahir: raw.tanggal_lahir || "", no_telepon: raw.no_telepon || "", alamat: raw.alamat || "", jurusan_id: matchedDept.id, kelas_id: matchedClass.id, status: raw.status || "aktif" } }; }} submitRow={async (payload) => { const response = await fetch(`${apiUrl}/api/siswa`, { method: "POST", headers: headers(), body: JSON.stringify(payload) }); const data = await response.json(); if (!response.ok) throw new Error(data.message || "Gagal menyimpan siswa"); }} onCompleted={(count) => { setMessage(`${count} data siswa berhasil diimpor`); void loadInitialData(); }} /><button onClick={startCreate} className="rounded-lg bg-primary-deep px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-ocean cursor-pointer">+ Tambah Siswa</button></div></div>{message && <Notice kind="success" message={message} />}{error && <Notice kind="error" message={error} />}<div className="overflow-x-auto custom-scrollbar rounded-xl border border-line bg-surface shadow-sm"><table className="w-full min-w-[760px] text-left text-sm"><thead className="bg-surface-muted border-b border-line text-xs uppercase font-bold tracking-wider text-ink-body"><tr><th className="px-5 py-3.5 font-bold text-ink-body">Siswa</th><th className="px-5 py-3.5 font-bold text-ink-body">NIS</th><th className="px-5 py-3.5 font-bold text-ink-body">Kelas / Jurusan</th><th className="px-5 py-3.5 font-bold text-ink-body">Status</th><th className="px-5 py-3.5 text-right font-bold text-ink-body">Aksi</th></tr></thead><tbody>{loading ? <tr><td colSpan={5} className="p-10 text-center text-ink-muted">Memuat data siswa...</td></tr> : filteredStudents.length === 0 ? <tr><td colSpan={5} className="p-10 text-center text-ink-muted">Belum ada data siswa.</td></tr> : filteredStudents.map((student) => <tr key={student.id} className="border-t border-line-subtle"><td className="px-5 py-4"><p className="font-semibold">{student.nama_lengkap}</p><p className="text-xs text-ink-muted">{student.email}</p></td><td className="px-5 py-4">{student.nis}</td><td className="px-5 py-4">{student.nama_kelas}<p className="text-xs text-ink-muted">{student.nama_jurusan}</p></td><td className="px-5 py-4"><span className="rounded-full bg-success-soft-strong px-2.5 py-1 text-xs font-semibold text-success">{student.status}</span></td><td className="px-5 py-4 text-right"><button onClick={() => startEdit(student)} className="mr-3 font-semibold text-primary-text hover:underline">Edit</button><button onClick={() => remove(student)} className="font-semibold text-danger hover:underline">Hapus</button></td></tr>)}</tbody></table></div></div>{isOpen && <div className="fixed inset-0 z-50 overflow-y-auto bg-overlay/45 p-4"><form onSubmit={save} className="mx-auto my-5 max-w-3xl rounded-xl bg-surface p-6 shadow-xl"><div className="mb-5 flex justify-between"><div><h2 className="text-lg font-bold">{editing ? "Edit Siswa" : "Tambah Siswa"}</h2><p className="text-sm text-ink-muted">{editing ? "Kosongkan password jika tidak ingin menggantinya." : "Akun login siswa dibuat bersamaan."}</p></div><button type="button" onClick={() => setIsOpen(false)} className="text-sm font-semibold text-ink-secondary">Tutup</button></div><div className="grid gap-4 md:grid-cols-2"><Field label="Nama lengkap *" value={form.nama_lengkap} onChange={(value) => update("nama_lengkap", value)} /><Field label="NIS *" value={form.nis} onChange={(value) => update("nis", value)} /><Field label="NISN" value={form.nisn} onChange={(value) => update("nisn", value)} /><Field label="Username *" value={form.username} onChange={(value) => update("username", value)} /><Field label="Email *" type="email" value={form.email} onChange={(value) => update("email", value)} /><PasswordField label={editing ? "Password baru" : "Password *"} value={form.password} visible={showPassword} required={!editing} onChange={(value) => update("password", value)} onToggle={() => setShowPassword((visible) => !visible)} /><Select label="Jenis kelamin *" value={form.jenis_kelamin} onChange={(value) => update("jenis_kelamin", value)} options={[["L", "Laki-laki"], ["P", "Perempuan"]]} placeholder="Pilih jenis kelamin" /><Select label="Status *" value={form.status} onChange={(value) => update("status", value)} options={[["aktif", "Aktif"], ["nonaktif", "Nonaktif"], ["lulus", "Lulus"], ["keluar", "Keluar"]]} /><Select label="Jurusan *" value={String(form.jurusan_id || "")} onChange={selectDepartment} options={departments.map((department) => [String(department.id), `${department.kode_jurusan} - ${department.nama_jurusan}`])} placeholder="Pilih jurusan" /><Select label="Kelas *" value={String(form.kelas_id || "")} onChange={(value) => update("kelas_id", Number(value))} options={classes.map((item) => [String(item.id), item.nama_kelas])} placeholder={form.jurusan_id ? "Pilih kelas" : "Pilih jurusan terlebih dahulu"} disabled={!form.jurusan_id} /><Field label="Tempat lahir" value={form.tempat_lahir} onChange={(value) => update("tempat_lahir", value)} /><Field label="Tanggal lahir" type="date" value={form.tanggal_lahir} onChange={(value) => update("tanggal_lahir", value)} /><Field label="No. telepon" value={form.no_telepon} onChange={(value) => update("no_telepon", value)} /></div><label className="mt-4 block text-sm font-medium">Alamat<textarea value={form.alamat} onChange={(event) => update("alamat", event.target.value)} className="mt-1 min-h-20 w-full rounded-lg border border-line-strong p-2"></textarea></label><div className="mt-6 flex justify-end gap-3"><button type="button" onClick={() => setIsOpen(false)} className="rounded-lg border border-line-strong px-4 py-2 text-sm font-semibold">Batal</button><button disabled={saving} className="rounded-lg bg-primary-deep px-4 py-2 text-sm font-semibold text-on-primary disabled:opacity-60">{saving ? "Menyimpan..." : "Simpan"}</button></div></form></div>}<ConfirmModal isOpen={deleteTarget !== null} title="Hapus Data Siswa" message={`Hapus akun dan data ${deleteTarget?.nama_lengkap || ""}? Tindakan ini tidak dapat dibatalkan.`} confirmLabel="Ya, Hapus" isLoading={isDeleting} onConfirm={() => void confirmDelete()} onCancel={() => setDeleteTarget(null)} /></main>;
}

function Notice({ kind, message }: { kind: "success" | "error"; message: string }) { return <p className={`mb-4 rounded-lg p-3 text-sm ${kind === "success" ? "bg-success-soft text-success" : "bg-danger-soft text-danger-strong"}`}>{message}</p>; }
function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) { return <label className="block text-sm font-medium">{label}<input required={label.endsWith("*")} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-line-strong px-3 py-2" /></label>; }
function PasswordField({ label, value, visible, required, onChange, onToggle }: { label: string; value: string; visible: boolean; required: boolean; onChange: (value: string) => void; onToggle: () => void }) { return <label className="block text-sm font-medium">{label}<div className="relative mt-1"><input required={required} type={visible ? "text" : "password"} value={value} onChange={(event) => onChange(event.target.value)} className="w-full rounded-lg border border-line-strong px-3 py-2 pr-11" /><button type="button" onClick={onToggle} aria-label={visible ? "Sembunyikan password" : "Tampilkan password"} className="absolute inset-y-0 right-0 flex items-center px-3 text-ink-muted hover:text-primary-text"><EyeIcon crossed={visible} /></button></div></label>; }
function EyeIcon({ crossed }: { crossed: boolean }) { return <svg viewBox="0 0 24 24" aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" />{crossed && <path d="m4 4 16 16" />}</svg>; }
function Select({ label, value, onChange, options, placeholder = "Pilih opsi", disabled = false }: { label: string; value: string; onChange: (value: string) => void; options: string[][]; placeholder?: string; disabled?: boolean }) { return <label className="block text-sm font-medium">{label}<select required disabled={disabled} value={value} onChange={(event) => onChange(event.target.value)} className="mt-1 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 disabled:bg-surface-muted"> <option value="">{placeholder}</option>{options.map(([id, name]) => <option key={id} value={id}>{name}</option>)}</select></label>; }

