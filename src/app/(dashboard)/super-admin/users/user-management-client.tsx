"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit2, Trash2, Users, Building2, Search, ShieldCheck, UserCheck, GraduationCap, X } from "lucide-react";
import { createUser, updateUser, deleteUser } from "@/app/actions/user-management";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";

const MySwal = withReactContent(Swal);

type UserData = {
  id: string;
  email: string;
  namaLengkap: string;
  role: string;
  dinasId: string | null;
  dinas?: { namaDinas: string } | null;
  statusMagang: string;
};

type DinasData = {
  id: string;
  namaDinas: string;
};

export function UserManagementClient({ users, dinasList }: { users: UserData[], dinasList: DinasData[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [isEdit, setIsEdit] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [formData, setFormData] = useState({
    id: "",
    namaLengkap: "",
    email: "",
    password: "",
    role: "MAHASISWA" as any,
    dinasId: "",
  });

  // Separate users by category
  const adminUsers = useMemo(() => users.filter(u => u.role === "SUPER_ADMIN" || u.role === "ADMIN_DINAS"), [users]);
  const mahasiswaUsers = useMemo(() => users.filter(u => u.role === "MAHASISWA"), [users]);

  // Filter by search
  const filteredAdmins = useMemo(() => {
    if (!searchQuery.trim()) return adminUsers;
    const q = searchQuery.toLowerCase();
    return adminUsers.filter(u =>
      u.namaLengkap.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.dinas?.namaDinas || "").toLowerCase().includes(q)
    );
  }, [adminUsers, searchQuery]);

  const filteredMahasiswa = useMemo(() => {
    if (!searchQuery.trim()) return mahasiswaUsers;
    const q = searchQuery.toLowerCase();
    return mahasiswaUsers.filter(u =>
      u.namaLengkap.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  }, [mahasiswaUsers, searchQuery]);

  const resetForm = () => {
    setFormData({ id: "", namaLengkap: "", email: "", password: "", role: "MAHASISWA", dinasId: "" });
    setIsEdit(false);
  };

  const openCreateModal = () => {
    resetForm();
    setIsOpen(true);
  };

  const openEditModal = (user: UserData) => {
    setFormData({
      id: user.id,
      namaLengkap: user.namaLengkap,
      email: user.email,
      password: "",
      role: user.role as any,
      dinasId: user.dinasId || "",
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
      role: formData.role,
      dinasId: formData.dinasId,
    };

    let res;
    if (isEdit) {
      res = await updateUser(formData.id, payload);
    } else {
      res = await createUser(payload);
    }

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
      title: "Hapus Pengguna?",
      text: `Anda yakin ingin menghapus akun ${namaLengkap}? Tindakan ini tidak dapat dibatalkan.`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#64748b",
      confirmButtonText: "Ya, Hapus!",
      cancelButtonText: "Batal"
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteUser(userId);
        if (res.success) {
          MySwal.fire("Terhapus!", "Akun telah dihapus.", "success");
        } else {
          MySwal.fire("Gagal", res.error || "Gagal menghapus pengguna.", "error");
        }
      }
    });
  };

  const renderUserCard = (u: UserData) => (
    <div key={u.id} className="bg-card/50 backdrop-blur-xl border border-border/50 shadow-sm hover:shadow-md hover:border-emerald-500/30 transition-all duration-300 group overflow-hidden rounded-3xl flex flex-col">
      <div className="p-6 flex-1 flex flex-col">
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-2">
            <div className={`p-3 rounded-2xl shrink-0 group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-300 ${
              u.role === "SUPER_ADMIN" ? "bg-purple-500/10 text-purple-600 dark:text-purple-400" :
              u.role === "ADMIN_DINAS" ? "bg-blue-500/10 text-blue-600 dark:text-blue-400" :
              "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
            }`}>
              {u.role === "SUPER_ADMIN" ? <ShieldCheck className="w-5 h-5" /> :
               u.role === "ADMIN_DINAS" ? <UserCheck className="w-5 h-5" /> :
               <GraduationCap className="w-5 h-5" />}
            </div>
            <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full uppercase tracking-wider border shrink-0 ${
              u.role === "SUPER_ADMIN" ? "bg-purple-500/10 text-purple-600 border-purple-500/20" :
              u.role === "ADMIN_DINAS" ? "bg-blue-500/10 text-blue-600 border-blue-500/20" :
              "bg-emerald-500/10 text-emerald-600 border-emerald-500/20"
            }`}>
              {u.role.replace("_", " ")}
            </span>
          </div>
          
          <div className="flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="outline" size="icon" onClick={() => openEditModal(u)} className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50">
              <Edit2 className="h-4 w-4" />
            </Button>
            {u.role !== "SUPER_ADMIN" && (
              <Button variant="outline" size="icon" onClick={() => handleDelete(u.id, u.namaLengkap)} className="h-8 w-8 text-red-600 border-red-200 hover:bg-red-50">
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
        
        <h4 className="text-lg font-bold text-foreground mb-1 line-clamp-1 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors">
          {u.namaLengkap}
        </h4>
        
        <p className="text-xs text-muted-foreground line-clamp-1 mb-6 flex-1">
          {u.email}
        </p>

        <div className="mt-auto pt-4 border-t border-border/50">
          {u.role === "ADMIN_DINAS" && u.dinas ? (
            <div className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-muted/60 text-xs font-semibold text-foreground border border-border/40">
              <Building2 className="w-3.5 h-3.5 text-blue-500" />
              <span className="line-clamp-1">{u.dinas.namaDinas}</span>
            </div>
          ) : u.role === "MAHASISWA" ? (
            <div className="flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-muted/60 text-xs font-semibold text-foreground border border-border/40">
              Status: 
              <span className={`px-2 py-0.5 text-[10px] font-bold rounded-full border ${
                u.statusMagang === "AKTIF_MAGANG" ? "bg-green-500/10 text-green-600 border-green-500/20" :
                u.statusMagang === "SELESAI_MAGANG" ? "bg-blue-500/10 text-blue-600 border-blue-500/20" :
                "bg-slate-500/10 text-slate-600 border-slate-500/20"
              }`}>
                {u.statusMagang.replace("_", " ")}
              </span>
            </div>
          ) : (
            <div className="h-8"></div>
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-8 w-full max-w-none pb-10">
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-6">
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-bold tracking-tight flex items-center gap-2 text-foreground">
            <Users className="h-5 w-5 sm:h-6 sm:w-6 text-emerald-500 shrink-0" /> 
            <span>Manajemen Users</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Kelola akun administrator dinas dan peserta magang (siswa/mahasiswa).
          </p>
        </div>

        {/* Controls: Search & Add Button */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
          <div className="flex items-center w-full sm:w-64 md:w-72 h-10 bg-card rounded-xl border border-border/80 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 px-3 transition-all">
            <Search className="h-4 w-4 text-muted-foreground shrink-0 mr-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari user / instansi..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 w-full h-full bg-transparent border-none outline-none text-xs sm:text-sm text-foreground placeholder:text-muted-foreground min-w-0"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="text-muted-foreground hover:text-foreground p-0.5 ml-1 shrink-0 cursor-pointer"
                title="Hapus pencarian"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          <Button 
            onClick={openCreateModal} 
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-medium shadow-sm h-10 px-4 rounded-xl flex items-center justify-center gap-2 whitespace-nowrap active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" /> 
            <span>Tambah Pengguna</span>
          </Button>
        </div>
      </div>

      {/* Admin Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 border border-blue-500/20">
            <ShieldCheck className="w-4 h-4" />
            <span className="text-sm font-bold">Administrator</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">{filteredAdmins.length} akun</span>
          <div className="flex-1 h-px bg-border/50"></div>
        </div>
        
        {filteredAdmins.length === 0 ? (
          <div className="text-center text-muted-foreground py-6 text-sm border border-dashed rounded-2xl bg-card/30">
            {searchQuery ? "Tidak ada admin yang cocok dengan pencarian." : "Belum ada akun administrator."}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredAdmins.map(renderUserCard)}
          </div>
        )}
      </div>

      {/* Mahasiswa Section */}
      <div className="space-y-4">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
            <GraduationCap className="w-4 h-4" />
            <span className="text-sm font-bold">Siswa / Mahasiswa</span>
          </div>
          <span className="text-xs text-muted-foreground font-medium">{filteredMahasiswa.length} akun</span>
          <div className="flex-1 h-px bg-border/50"></div>
        </div>

        {filteredMahasiswa.length === 0 ? (
          <div className="text-center text-muted-foreground py-6 text-sm border border-dashed rounded-2xl bg-card/30">
            {searchQuery ? "Tidak ada mahasiswa yang cocok dengan pencarian." : "Belum ada akun mahasiswa."}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredMahasiswa.map(renderUserCard)}
          </div>
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="sm:max-w-2xl">
          <form onSubmit={handleSubmit}>
            <DialogHeader>
              <DialogTitle>{isEdit ? "Edit Pengguna" : "Tambah Pengguna Baru"}</DialogTitle>
            </DialogHeader>
            <div className="grid md:grid-cols-2 gap-6 py-6">
              <div className="space-y-4 min-w-0">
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
                  <Input id="password" type="password" value={formData.password} onChange={(e) => setFormData({...formData, password: e.target.value})} required={!isEdit} />
                </div>
              </div>
              <div className="space-y-4 min-w-0">
                <div className="grid gap-2">
                  <Label>Role</Label>
                  <Select value={formData.role} onValueChange={(val: any) => setFormData({...formData, role: val})}>
                    <SelectTrigger>
                      <SelectValue placeholder="Pilih Role">
                        {formData.role === "ADMIN_DINAS" ? "Admin Dinas" : formData.role === "MAHASISWA" ? "Siswa / Mahasiswa" : formData.role === "SUPER_ADMIN" ? "Super Admin" : ""}
                      </SelectValue>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="MAHASISWA">Siswa / Mahasiswa</SelectItem>
                      <SelectItem value="ADMIN_DINAS">Admin Dinas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {formData.role === "ADMIN_DINAS" && (
                  <div className="grid gap-3">
                    <Label>Instansi / Dinas</Label>
                    <Select value={formData.dinasId || undefined} onValueChange={(val: any) => setFormData({...formData, dinasId: val || ""})}>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih Instansi">
                          {formData.dinasId ? dinasList.find(d => d.id === formData.dinasId)?.namaDinas || "Instansi tidak ditemukan" : ""}
                        </SelectValue>
                      </SelectTrigger>
                      <SelectContent>
                        {dinasList.map(d => (
                          <SelectItem key={d.id} value={d.id}>{d.namaDinas}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {/* Preview Instansi Card */}
                    {formData.dinasId && (
                      <div className="mt-2 p-4 rounded-xl border border-border bg-emerald-500/5 flex flex-col gap-1 shadow-sm overflow-hidden">
                        <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">Terpilih:</span>
                        <div className="font-semibold text-sm text-foreground whitespace-normal break-words">
                          {dinasList.find(d => d.id === formData.dinasId)?.namaDinas || "Instansi tidak ditemukan"}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsOpen(false)}>Batal</Button>
              <Button type="submit" disabled={isLoading} className="bg-emerald-600 hover:bg-emerald-700 text-white">
                {isLoading ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
