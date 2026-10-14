"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Search, GraduationCap, School, BookOpen, FileText } from "lucide-react";
import { createUser, updateUser, deleteUser } from "@/app/actions/user-management";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

type MahasiswaData = {
  id: string;
  email: string;
  namaLengkap: string;
  role: string;
  asalKampus: string | null;
  jurusan: string | null;
  noTelp: string | null;
  statusMagang: string;
  createdAt: Date;
  dinasId: string | null;
  dinas?: { namaDinas: string } | null;
  _count: { pendaftaran: number };
};

export function MahasiswaManagementClient({ users }: { users: MahasiswaData[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    id: "",
    namaLengkap: "",
    email: "",
    password: "",
  });

  const filteredUsers = useMemo(() => {
    if (!searchQuery.trim()) return users;
    const q = searchQuery.toLowerCase();
    return users.filter(u =>
      u.namaLengkap.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.asalKampus || "").toLowerCase().includes(q) ||
      (u.jurusan || "").toLowerCase().includes(q) ||
      u.statusMagang.toLowerCase().replace("_", " ").includes(q)
    );
  }, [users, searchQuery]);

  const resetForm = () => {
    setFormData({ id: "", namaLengkap: "", email: "", password: "" });
    setIsEdit(false);
  };

  const openCreateModal = () => { resetForm(); setIsOpen(true); };

  const openEditModal = (user: MahasiswaData) => {
    setFormData({
      id: user.id,
      namaLengkap: user.namaLengkap,
      email: user.email,
      password: "",
    });
    setIsEdit(true);
    setIsOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    const payload = {
      namaLengkap: formData.namaLengkap,
      email: formData.email,
      password: formData.password,
      role: "MAHASISWA" as any,
      dinasId: "",
    };
    const res = isEdit ? await updateUser(formData.id, payload) : await createUser(payload);
    setIsLoading(false);
    if (res.success) {
      setIsOpen(false);
      MySwal.fire("Berhasil", `Akun berhasil ${isEdit ? 'diperbarui' : 'dibuat'}.`, "success");
    } else {
      MySwal.fire("Gagal", res.error || "Terjadi kesalahan.", "error");
    }
  };

  const handleDelete = (userId: string, namaLengkap: string) => {
    MySwal.fire({
      title: "Hapus Mahasiswa?",
      text: `Anda yakin ingin menghapus akun ${namaLengkap}? Semua data pendaftaran juga akan dihapus.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteUser(userId);
        if (res.success) MySwal.fire("Terhapus!", "Akun telah dihapus.", "success");
        else MySwal.fire("Gagal", res.error || "Gagal menghapus.", "error");
      }
    });
  };

  return (
    <div className="space-y-6 w-full max-w-none">
      {/* Header */}
      <div className="flex flex-row items-center justify-between gap-4 w-full mb-2">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <GraduationCap className="h-6 w-6 text-emerald-500" /> Kelola Mahasiswa
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Kelola akun peserta magang (siswa/mahasiswa). Total: <strong>{users.length}</strong> akun.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <div className="relative hidden sm:block w-[280px]">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Cari nama, email, kampus..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-10 rounded-xl bg-card/50 border-border/50 focus:border-emerald-500/50"
            />
          </div>
          <Button onClick={openCreateModal} className="bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shrink-0">
            <Plus className="w-4 h-4 mr-2" /> Tambah Mahasiswa
          </Button>
        </div>
      </div>

      {/* Mobile Search */}
      <div className="relative sm:hidden w-full">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Cari nama, email, kampus, jurusan..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="pl-10 h-11 rounded-xl bg-card/50 border-border/50 focus:border-emerald-500/50"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: "Total", value: users.length, color: "text-foreground" },
          { label: "Belum Magang", value: users.filter(u => u.statusMagang === "BELUM_MAGANG").length, color: "text-slate-500" },
          { label: "Aktif Magang", value: users.filter(u => u.statusMagang === "AKTIF_MAGANG").length, color: "text-emerald-600" },
          { label: "Selesai", value: users.filter(u => u.statusMagang === "SELESAI_MAGANG").length, color: "text-blue-600" },
        ].map((stat) => (
          <div key={stat.label} className="px-4 py-3 rounded-2xl border border-border/50 bg-card/50 text-center">
            <div className={`text-xl sm:text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <div className="text-[10px] sm:text-xs text-muted-foreground font-medium uppercase tracking-wider">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* User Grid */}
      {filteredUsers.length === 0 ? (
        <div className="text-center text-muted-foreground py-12 text-sm border border-dashed rounded-2xl bg-card/30">
          {searchQuery ? "Tidak ada mahasiswa yang cocok dengan pencarian." : "Belum ada akun mahasiswa."}
        </div>
      ) : (
        <div className="grid gap-4 sm:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
          {filteredUsers.map((u) => (
            <div key={u.id} className="bg-card/50 backdrop-blur-xl border border-border/50 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col">
              <div className="p-5 sm:p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-3 mb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2.5 sm:p-3 rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 shrink-0 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider border shrink-0 ${
                      u.statusMagang === "AKTIF_MAGANG" ? "bg-green-500/10 text-green-600 border-green-500/20" :
                      u.statusMagang === "SELESAI_MAGANG" ? "bg-blue-500/10 text-blue-600 border-blue-500/20" :
                      "bg-slate-500/10 text-slate-600 border-slate-500/20"
                    }`}>
                      {u.statusMagang.replace("_", " ")}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                    <Button variant="outline" size="icon" onClick={() => openEditModal(u)} className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50">
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDelete(u.id, u.namaLengkap)} className="h-8 w-8 text-red-600 border-red-200 hover:bg-red-50">
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
                
                <h4 className="text-base sm:text-lg font-bold text-foreground mb-1 line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
                  {u.namaLengkap}
                </h4>
                <p className="text-xs text-muted-foreground line-clamp-1 mb-3">{u.email}</p>

                {/* Details */}
                <div className="space-y-1.5 mb-4 flex-1">
                  {u.asalKampus && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <School className="w-3 h-3 shrink-0" />
                      <span className="line-clamp-1">{u.asalKampus}</span>
                    </div>
                  )}
                  {u.jurusan && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <BookOpen className="w-3 h-3 shrink-0" />
                      <span className="line-clamp-1">{u.jurusan}</span>
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-3 sm:pt-4 border-t border-border/50 flex items-center gap-3">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-xs font-semibold text-foreground border border-border/40 flex-1 justify-center">
                    <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {u._count.pendaftaran} Pendaftaran
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-md max-h-[90vh] overflow-y-auto">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{isEdit ? "Edit Mahasiswa" : "Tambah Mahasiswa Baru"}</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 py-6">
              <div className="grid gap-2">
                <Label htmlFor="namaLengkap">Nama Lengkap</Label>
                <Input id="namaLengkap" value={formData.namaLengkap} onChange={(e) => setFormData({...formData, namaLengkap: e.target.value})} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="email">Email</Label>
                <Input id="email" type="email" value={formData.email} onChange={(e) => setFormData({...formData, email: e.target.value})} required />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="password">Password {isEdit && <span className="text-xs text-muted-foreground font-normal">(kosongkan jika tidak diubah)</span>}</Label>
                <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required={!isEdit} minLength={8} placeholder={isEdit ? "Minimal 8 karakter jika diubah" : "Minimal 8 karakter"} />
              </div>
            </div>
            <DialogFooter className="flex-col sm:flex-row gap-2">
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)} className="w-full sm:w-auto">Batal</Button>
              <Button type="submit" disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white w-full sm:w-auto">
                {isLoading ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
