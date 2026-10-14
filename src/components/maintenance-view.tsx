import { Settings } from "lucide-react";

export default function MaintenanceView() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-background p-4 text-center">
      <div className="w-24 h-24 bg-amber-500/10 text-amber-500 rounded-full flex items-center justify-center mb-6 relative">
        <Settings className="w-12 h-12 animate-spin" style={{ animationDuration: "4s" }} />
        <div className="absolute inset-0 rounded-full border-2 border-amber-500/30 animate-ping" style={{ animationDuration: "2s" }}></div>
      </div>
      
      <h1 className="text-3xl md:text-4xl font-bold text-foreground mb-4 tracking-tight">Sistem Sedang Dalam Perbaikan</h1>
      
      <p className="text-muted-foreground max-w-lg mb-8 leading-relaxed text-sm md:text-base">
        Mohon maaf, saat ini portal SIMAGANG sedang dalam masa pemeliharaan rutin untuk meningkatkan kualitas layanan. Silakan kembali beberapa saat lagi.
      </p>
      
    </div>
  );
}
