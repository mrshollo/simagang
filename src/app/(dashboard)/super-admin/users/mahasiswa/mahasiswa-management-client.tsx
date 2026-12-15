"use client";

import { useState, useMemo } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Search, GraduationCap, School, BookOpen, FileText, X, Camera, CreditCard } from "lucide-react";
import { createUser, updateUser, deleteUser, updateMahasiswaPhoto } from "@/app/actions/user-management";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import Image from "next/image";
import { IdCardModal } from "@/components/id-card-modal";
import { UploadButton } from "@/utils/uploadthing";

const MySwal = withReactContent(Swal);

type MahasiswaData = {
  id: string;
  email: string;
  namaLengkap: string;
  role: string;
  nik?: string | null;
  fotoProfile?: string | null;
  asalKampus: string | null;
  jurusan: string | null;
  jenjangPendidikan?: string | null;
  noTelp: string | null;
  statusMagang: string;
  createdAt: Date;
  dinasId: string | null;
  dinas?: { namaDinas: string } | null;
  pendaftaran?: {
    lowongan: {
      posisi: string;
      dinas: { namaDinas: string };
    };
  }[];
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
    fotoProfile: "",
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
    setFormData({ id: "", namaLengkap: "", email: "", password: "", fotoProfile: "" });
    setIsEdit(false);
  };

  const openCreateModal = () => { resetForm(); setIsOpen(true); };

  const openEditModal = (user: MahasiswaData) => {
    setFormData({
      id: user.id,
      namaLengkap: user.namaLengkap,
      email: user.email,
      password: "",
      fotoProfile: user.fotoProfile || "",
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
      fotoProfile: formData.fotoProfile || undefined,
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
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-6">
        {/* Title & Subtitle */}
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2.5 text-foreground">
            <GraduationCap className="h-6 w-6 text-emerald-500 shrink-0" /> 
            <span>Kelola Mahasiswa</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Kelola akun peserta magang (siswa/mahasiswa). Total: <strong>{users.length}</strong> akun.
          </p>
        </div>

        {/* Controls: Search & Add Button */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
          {/* Search Input */}
          <div className="flex items-center w-full sm:w-64 md:w-72 h-10 bg-card rounded-xl border border-border/80 focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 px-3 transition-all">
            <Search className="h-4 w-4 text-muted-foreground shrink-0 mr-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama, email, kampus..."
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

          {/* Tambah Button */}
          <Button 
            onClick={openCreateModal} 
            className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white shadow-sm shrink-0 h-10 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Mahasiswa</span>
          </Button>
        </div>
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
                  <div className="flex items-center gap-2.5">
                    <div className="relative w-11 h-11 rounded-2xl overflow-hidden bg-emerald-500/10 border border-emerald-500/20 shrink-0 flex items-center justify-center group-hover:scale-105 transition-transform">
                      {u.fotoProfile ? (
                        <Image src={u.fotoProfile} alt={u.namaLengkap} fill className="object-cover" />
                      ) : (
                        <GraduationCap className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      )}
                    </div>
                    <div className="flex flex-col gap-0.5">
                      <span className={`px-2 py-0.5 text-[9px] font-bold rounded-full uppercase tracking-wider border shrink-0 w-fit ${
                        u.statusMagang === "AKTIF_MAGANG" ? "bg-green-500/10 text-green-600 border-green-500/20" :
                        u.statusMagang === "SELESAI_MAGANG" ? "bg-blue-500/10 text-blue-600 border-blue-500/20" :
                        "bg-slate-500/10 text-slate-600 border-slate-500/20"
                      }`}>
                        {u.statusMagang.replace("_", " ")}
                      </span>
                      {u.nik && <span className="text-[10px] text-muted-foreground font-mono">{u.nik}</span>}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-1.5 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity shrink-0">
                    <Button variant="outline" size="icon" onClick={() => openEditModal(u)} className="h-8 w-8 text-blue-600 border-blue-200 hover:bg-blue-50" title="Edit Data Mahasiswa">
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button variant="outline" size="icon" onClick={() => handleDelete(u.id, u.namaLengkap)} className="h-8 w-8 text-red-600 border-red-200 hover:bg-red-50" title="Hapus Akun">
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
                      <span className="line-clamp-1">{u.jenjangPendidikan ? `${u.jenjangPendidikan} • ` : ""}{u.asalKampus}</span>
                    </div>
                  )}
                  {u.jurusan && (
                    <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                      <BookOpen className="w-3 h-3 shrink-0" />
                      <span className="line-clamp-1">{u.jurusan}</span>
                    </div>
                  )}
                </div>

                <div className="mt-auto pt-3 sm:pt-4 border-t border-border/50 flex flex-wrap items-center gap-2">
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-muted/60 text-xs font-semibold text-foreground border border-border/40 flex-1 justify-center min-w-[110px]">
                    <FileText className="w-3.5 h-3.5 text-indigo-500 shrink-0" /> {u._count.pendaftaran} Pendaftaran
                  </div>
                  <IdCardModal
                    student={{
                      id: u.id,
                      namaLengkap: u.namaLengkap,
                      email: u.email,
                      nik: u.nik,
                      asalKampus: u.asalKampus,
                      jurusan: u.jurusan,
                      jenjangPendidikan: u.jenjangPendidikan,
                      noTelp: u.noTelp,
                      fotoProfile: u.fotoProfile,
                      statusMagang: u.statusMagang,
                      dinasName: u.pendaftaran?.[0]?.lowongan?.dinas?.namaDinas || u.dinas?.namaDinas || null,
                      posisi: u.pendaftaran?.[0]?.lowongan?.posisi || null,
                    }}
                  />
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
              {/* Photo section */}
              {isEdit && (
                <div className="flex flex-col items-center justify-center gap-2 p-3 bg-muted/30 rounded-2xl border border-border/50">
                  <div className="relative w-20 h-20 rounded-full overflow-hidden bg-muted border-2 border-emerald-500/40 flex items-center justify-center">
                    {formData.fotoProfile ? (
                      <Image src={formData.fotoProfile} alt={formData.namaLengkap} fill className="object-cover" />
                    ) : (
                      <Camera className="w-8 h-8 text-muted-foreground opacity-50" />
                    )}
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <span className="text-[11px] font-semibold text-muted-foreground">Foto Profil ID Card</span>
                    <UploadButton
                      endpoint="imageUploader"
                      content={{ button: formData.fotoProfile ? "Ganti Foto" : "Unggah Foto" }}
                      onClientUploadComplete={(res) => {
                        if (res && res[0]) {
                          setFormData(prev => ({ ...prev, fotoProfile: res[0].url }));
                        }
                      }}
                      appearance={{
                        button: "h-7 px-3 text-[11px] bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg",
                        allowedContent: "hidden"
                      }}
                    />
                  </div>
                </div>
              )}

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
