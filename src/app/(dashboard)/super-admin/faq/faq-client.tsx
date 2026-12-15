"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { HelpCircle, Plus, Edit, Trash2, Save, X, Search } from "lucide-react";
import { createFaq, updateFaq, deleteFaq } from "@/app/actions/faq";
import Swal from "sweetalert2";
import withReactContent from "sweetalert2-react-content";
import { useRouter } from "next/navigation";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";

const MySwal = withReactContent(Swal);

export function FaqClient({ initialFaqs }: { initialFaqs: any[] }) {
  const router = useRouter();
  const [faqs, setFaqs] = useState(initialFaqs);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [editingFaq, setEditingFaq] = useState<any>(null);
  const [viewingFaq, setViewingFaq] = useState<any>(null);
  
  // Form States
  const [searchQuery, setSearchQuery] = useState("");
  const [pertanyaan, setPertanyaan] = useState("");
  const [jawaban, setJawaban] = useState("");
  const [urutan, setUrutan] = useState("0");
  const [isActive, setIsActive] = useState(true);
  const [loading, setLoading] = useState(false);

  const openAddModal = () => {
    setEditingFaq(null);
    setPertanyaan("");
    setJawaban("");
    setUrutan(faqs.length.toString());
    setIsActive(true);
    setIsModalOpen(true);
  };

  const openEditModal = (faq: any) => {
    setEditingFaq(faq);
    setPertanyaan(faq.pertanyaan);
    setJawaban(faq.jawaban);
    setUrutan(faq.urutan.toString());
    setIsActive(faq.isActive);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    if (editingFaq) {
      const res = await updateFaq(editingFaq.id, {
        pertanyaan,
        jawaban,
        urutan: parseInt(urutan) || 0,
        isActive
      });
      if (res.success) {
        setFaqs(faqs.map(f => f.id === editingFaq.id ? res.data : f));
        MySwal.fire({ icon: "success", title: "Berhasil", text: "FAQ diperbarui!", toast: true, position: "top-end", showConfirmButton: false, timer: 1500 });
        setIsModalOpen(false);
        router.refresh();
      } else {
        MySwal.fire({ icon: "error", title: "Gagal", text: res.error });
      }
    } else {
      const res = await createFaq({
        pertanyaan,
        jawaban,
        urutan: parseInt(urutan) || 0,
        isActive
      });
      if (res.success) {
        setFaqs([...faqs, res.data].sort((a: any, b: any) => a.urutan - b.urutan));
        MySwal.fire({ icon: "success", title: "Berhasil", text: "FAQ ditambahkan!", toast: true, position: "top-end", showConfirmButton: false, timer: 1500 });
        setIsModalOpen(false);
        router.refresh();
      } else {
        MySwal.fire({ icon: "error", title: "Gagal", text: res.error });
      }
    }
    setLoading(false);
  };

  const handleDelete = async (id: string) => {
    MySwal.fire({
      title: 'Hapus FAQ?',
      text: "Data ini tidak dapat dikembalikan!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#d1d5db',
      confirmButtonText: 'Ya, Hapus!',
      cancelButtonText: 'Batal'
    }).then(async (result) => {
      if (result.isConfirmed) {
        const res = await deleteFaq(id);
        if (res.success) {
          setFaqs(faqs.filter(f => f.id !== id));
          MySwal.fire({ icon: "success", title: "Terhapus!", toast: true, position: "top-end", showConfirmButton: false, timer: 1500 });
          router.refresh();
        } else {
          MySwal.fire({ icon: "error", title: "Gagal", text: res.error });
        }
      }
    });
  };

  const filteredFaqs = faqs.filter((faq) =>
    faq.pertanyaan.toLowerCase().includes(searchQuery.toLowerCase()) ||
    faq.jawaban.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 w-full max-w-none">
      {/* Header & Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 w-full mb-6">
        {/* Title & Subtitle */}
        <div className="text-left flex-1 min-w-[260px]">
          <h1 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2.5 text-foreground">
            <HelpCircle className="h-6 w-6 text-indigo-500 shrink-0" /> 
            <span>Kelola FAQ</span>
          </h1>
          <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
            Atur pertanyaan dan jawaban yang akan tampil di halaman depan. Total: <strong>{faqs.length}</strong> pertanyaan.
          </p>
        </div>

        {/* Controls: Search & Add Button */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 sm:gap-3 w-full sm:w-auto shrink-0">
          {/* Search Input */}
          <div className="flex items-center w-full sm:w-64 md:w-72 h-10 bg-card rounded-xl border border-border/80 focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/20 px-3 transition-all">
            <Search className="h-4 w-4 text-muted-foreground shrink-0 mr-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari pertanyaan / jawaban..."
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
            onClick={openAddModal} 
            className="w-full sm:w-auto bg-indigo-600 hover:bg-indigo-700 text-white shadow-sm shrink-0 h-10 px-4 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-2 whitespace-nowrap active:scale-[0.98] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah FAQ</span>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredFaqs.length === 0 ? (
          <div className="col-span-full text-center py-12 border-2 border-dashed border-border rounded-xl text-muted-foreground">
            {faqs.length === 0 ? "Belum ada FAQ. Silakan tambahkan baru." : "Tidak ada FAQ yang sesuai dengan pencarian."}
          </div>
        ) : (
          filteredFaqs.map((faq) => (
            <Card key={faq.id} className={`transition-all hover:shadow-lg flex flex-col ${!faq.isActive ? 'opacity-60 grayscale-[0.5]' : ''}`}>
              <div 
                className="flex-1 p-5 cursor-pointer flex flex-col"
                onClick={() => {
                  setViewingFaq(faq);
                  setIsDetailOpen(true);
                }}
              >
                <div className="flex items-center gap-2 mb-3">
                  <span className="bg-muted px-2 py-0.5 rounded text-xs font-bold text-muted-foreground">Urutan: {faq.urutan}</span>
                  {!faq.isActive && <span className="bg-red-500/10 text-red-600 px-2 py-0.5 rounded text-xs font-bold">Tidak Aktif</span>}
                </div>
                <h3 className="font-bold text-lg mb-2 line-clamp-2">{faq.pertanyaan}</h3>
                <p className="text-muted-foreground text-sm line-clamp-3 mb-4">{faq.jawaban}</p>
                <div className="mt-auto pt-4 border-t border-border/50 text-xs font-bold text-indigo-500 flex items-center">
                  Lihat Detail <HelpCircle className="h-3.5 w-3.5 ml-1" />
                </div>
              </div>
              <div className="bg-muted/30 p-3 border-t border-border/50 flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 h-8 text-xs" onClick={() => openEditModal(faq)}>
                  <Edit className="h-3.5 w-3.5 mr-1.5" /> Edit
                </Button>
                <Button variant="destructive" size="sm" className="flex-1 h-8 text-xs" onClick={() => handleDelete(faq.id)}>
                  <Trash2 className="h-3.5 w-3.5 mr-1.5" /> Hapus
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Modal Detail FAQ */}
      <Dialog open={isDetailOpen} onOpenChange={setIsDetailOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-foreground">Detail FAQ</DialogTitle>
          </DialogHeader>
          {viewingFaq && (
            <div className="space-y-6 mt-2">
              <div className="flex gap-2">
                <span className="bg-indigo-500/10 text-indigo-700 px-3 py-1 rounded-full text-xs font-bold">Urutan: {viewingFaq.urutan}</span>
                <span className={`px-3 py-1 rounded-full text-xs font-bold ${viewingFaq.isActive ? 'bg-emerald-500/10 text-emerald-700' : 'bg-red-500/10 text-red-700'}`}>
                  {viewingFaq.isActive ? 'Status: Aktif' : 'Status: Tidak Aktif'}
                </span>
              </div>
              
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-muted-foreground mb-2">Pertanyaan</h4>
                <div className="text-lg font-bold text-foreground bg-muted/50 p-4 rounded-xl border border-border/50">
                  {viewingFaq.pertanyaan}
                </div>
              </div>
              
              <div>
                <h4 className="text-sm font-black uppercase tracking-wider text-muted-foreground mb-2">Jawaban</h4>
                <div className="text-base text-foreground font-medium leading-relaxed bg-muted/30 p-4 rounded-xl border border-border/50 whitespace-pre-wrap">
                  {viewingFaq.jawaban}
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-border/50 gap-3">
                <Button variant="outline" onClick={() => setIsDetailOpen(false)}>Tutup</Button>
                <Button 
                  className="bg-indigo-600 hover:bg-indigo-700 text-white"
                  onClick={() => {
                    setIsDetailOpen(false);
                    openEditModal(viewingFaq);
                  }}
                >
                  <Edit className="h-4 w-4 mr-2" /> Edit FAQ Ini
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingFaq ? "Edit FAQ" : "Tambah FAQ Baru"}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Pertanyaan</Label>
              <Input required value={pertanyaan} onChange={e => setPertanyaan(e.target.value)} placeholder="Contoh: Apa itu program magang ini?" />
            </div>
            <div className="space-y-2">
              <Label>Jawaban</Label>
              <Textarea required value={jawaban} onChange={e => setJawaban(e.target.value)} placeholder="Tuliskan jawaban..." className="min-h-[100px]" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Urutan Tampil</Label>
                <Input type="number" required value={urutan} onChange={e => setUrutan(e.target.value)} />
              </div>
              <div className="space-y-2 flex flex-col">
                <Label>Status</Label>
                <Button 
                  type="button" 
                  variant={isActive ? "default" : "secondary"} 
                  onClick={() => setIsActive(!isActive)}
                  className={`mt-1 justify-start ${isActive ? 'bg-emerald-500 hover:bg-emerald-600' : ''}`}
                >
                  {isActive ? "Aktif (Tampil)" : "Tidak Aktif (Sembunyi)"}
                </Button>
              </div>
            </div>
            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={() => setIsModalOpen(false)}>Batal</Button>
              <Button type="submit" disabled={loading} className="bg-indigo-600 hover:bg-indigo-700">
                {loading ? "Menyimpan..." : "Simpan FAQ"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
