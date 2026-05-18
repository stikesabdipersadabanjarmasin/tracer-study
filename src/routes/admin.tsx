import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { listSubmissions, deleteSubmission, type Submission } from "@/lib/tracer/storage";
import { exportToExcel, downloadBlob } from "@/lib/tracer/excel-export";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { F8_OPTIONS } from "@/lib/tracer/config";
import { ArrowLeft, Download, FileSpreadsheet, LogOut, Trash2, Users } from "lucide-react";
import { isAdminAuthenticated, logoutAdmin } from "@/lib/tracer/admin-auth";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
  head: () => ({ meta: [{ title: "Admin — Tracer Study" }] }),
});

function AdminPage() {
  const navigate = useNavigate();
  const [authed, setAuthed] = useState(false);
  const [items, setItems] = useState<Submission[]>([]);
  const [exporting, setExporting] = useState(false);
  const [viewing, setViewing] = useState<Submission | null>(null);

  const refresh = () => setItems(listSubmissions());
  useEffect(() => {
    if (!isAdminAuthenticated()) {
      navigate({ to: "/admin-login" });
      return;
    }
    setAuthed(true);
    refresh();
  }, [navigate]);

  const handleLogout = () => {
    logoutAdmin();
    toast.success("Berhasil logout");
    navigate({ to: "/admin-login" });
  };

  if (!authed) return null;

  const handleExport = async () => {
    if (items.length === 0) {
      toast.error("Belum ada data untuk diekspor");
      return;
    }
    setExporting(true);
    try {
      const result = await exportToExcel(items);
      const ts = new Date().toISOString().replace(/[:.]/g, "-").slice(0, 19);
      downloadBlob(result.blob, `tracer_study_${ts}.xlsx`);
      if (result.usedTemplate) {
        toast.success(
          `Excel berhasil diekspor menggunakan template resmi (${result.unmappedCodes.length} kode tidak dipetakan)`,
        );
      } else {
        toast.warning(
          "Template resmi belum tersedia di /public/templates/tracer_template.xlsx — menggunakan format fallback dengan semua kode resmi.",
        );
      }
    } catch (err) {
      console.error(err);
      toast.error("Gagal mengekspor Excel");
    } finally {
      setExporting(false);
    }
  };

  const handleDelete = (id: string) => {
    if (!confirm("Hapus respons ini?")) return;
    deleteSubmission(id);
    refresh();
    toast.success("Respons dihapus");
  };

  const stats = computeStats(items);

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-muted/30">
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="h-4 w-4" /> Kembali ke form
          </Link>
          <div className="flex items-center gap-3">
            <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider hidden sm:block">
              Admin Dashboard
            </div>
            <Button size="sm" variant="outline" onClick={handleLogout}>
              <LogOut className="h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Data Responden</h1>
            <p className="text-sm text-muted-foreground">
              Kelola dan ekspor data tracer study alumni
            </p>
          </div>
          <Button onClick={handleExport} disabled={exporting} className="shadow-elegant">
            <Download className="h-4 w-4" />
            {exporting ? "Mengekspor…" : "Unduh Excel (.xlsx)"}
          </Button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
          <StatCard icon={<Users className="h-4 w-4" />} label="Total" value={items.length} highlight />
          {F8_OPTIONS.map((o) => (
            <StatCard key={o.value} label={shortLabel(String(o.label))} value={stats[o.value as number] ?? 0} />
          ))}
        </div>

        {/* Table */}
        <div className="rounded-2xl border bg-card shadow-card overflow-hidden">
          <div className="border-b px-4 py-3 flex items-center gap-2 text-sm font-medium">
            <FileSpreadsheet className="h-4 w-4 text-primary" />
            Respons ({items.length})
          </div>
          {items.length === 0 ? (
            <div className="p-12 text-center text-sm text-muted-foreground">
              Belum ada respons. Bagikan tautan form ke alumni Anda.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/50 text-xs uppercase tracking-wider text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2">Tanggal</th>
                    <th className="text-left px-4 py-2">NIM</th>
                    <th className="text-left px-4 py-2">Nama</th>
                    <th className="text-left px-4 py-2">Email</th>
                    <th className="text-left px-4 py-2">Status (f8)</th>
                    <th className="text-right px-4 py-2">Aksi</th>
                  </tr>
                </thead>
                <tbody>
                  {items.map((s) => (
                    <tr key={s.id} className="border-t hover:bg-muted/30">
                      <td className="px-4 py-2 text-xs text-muted-foreground">
                        {new Date(s.submittedAt).toLocaleString("id-ID")}
                      </td>
                      <td className="px-4 py-2 font-mono text-xs">{String(s.data["Nomor Mhs"] ?? "—")}</td>
                      <td className="px-4 py-2">{String(s.data["Nama"] ?? "—")}</td>
                      <td className="px-4 py-2 text-muted-foreground">{String(s.data["Email"] ?? "—")}</td>
                      <td className="px-4 py-2">
                        <StatusBadge value={s.data.f8 as number} />
                      </td>
                      <td className="px-4 py-2 text-right space-x-1">
                        <Button size="sm" variant="ghost" onClick={() => setViewing(s)}>
                          Lihat
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDelete(s.id)}
                          className="text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-dashed bg-muted/30 p-4 text-xs text-muted-foreground">
          <strong className="text-foreground">Template Excel resmi:</strong> Letakkan file{" "}
          <code className="font-mono bg-card px-1.5 py-0.5 rounded">tracer_template.xlsx</code> di folder{" "}
          <code className="font-mono bg-card px-1.5 py-0.5 rounded">public/templates/</code>. Kolom akan
          dipetakan otomatis berdasarkan header resmi (Kode Pt, Nomor Mhs, f8, f502, …) di baris pertama.
          Jika belum tersedia, sistem mengekspor format fallback berisi seluruh kode resmi.
        </div>
      </main>

      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Respons</DialogTitle>
            <DialogDescription>
              {viewing && new Date(viewing.submittedAt).toLocaleString("id-ID")}
            </DialogDescription>
          </DialogHeader>
          {viewing && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
              {Object.entries(viewing.data)
                .filter(([, v]) => v !== undefined && v !== null && v !== "")
                .map(([k, v]) => (
                  <div key={k} className="rounded-md border bg-card p-2">
                    <div className="font-mono text-[10px] text-muted-foreground uppercase">{k}</div>
                    <div className="text-sm break-words">{String(v)}</div>
                  </div>
                ))}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function shortLabel(label: string) {
  if (label.startsWith("Bekerja")) return "Bekerja";
  if (label.startsWith("Belum")) return "Belum bisa";
  if (label.startsWith("Wiraswasta")) return "Wiraswasta";
  if (label.startsWith("Melanjutkan")) return "Studi lanjut";
  if (label.startsWith("Tidak")) return "Mencari kerja";
  return label;
}

function computeStats(items: Submission[]): Record<number, number> {
  const out: Record<number, number> = {};
  for (const s of items) {
    const v = s.data.f8 as number | undefined;
    if (typeof v === "number") out[v] = (out[v] ?? 0) + 1;
  }
  return out;
}

function StatCard({
  icon,
  label,
  value,
  highlight,
}: {
  icon?: React.ReactNode;
  label: string;
  value: number;
  highlight?: boolean;
}) {
  return (
    <div
      className={
        highlight
          ? "rounded-xl border bg-gradient-to-br from-primary to-[oklch(0.55_0.18_220)] text-primary-foreground p-3 shadow-elegant"
          : "rounded-xl border bg-card p-3"
      }
    >
      <div className={`text-[10px] uppercase tracking-wider flex items-center gap-1 ${highlight ? "opacity-90" : "text-muted-foreground"}`}>
        {icon}
        {label}
      </div>
      <div className="mt-1 text-2xl font-bold">{value}</div>
    </div>
  );
}

function StatusBadge({ value }: { value?: number }) {
  if (value === undefined || value === null) return <span className="text-muted-foreground">—</span>;
  const opt = F8_OPTIONS.find((o) => o.value === value);
  const colors: Record<number, string> = {
    1: "bg-success/15 text-[oklch(0.4_0.15_150)] border-success/30",
    2: "bg-muted text-muted-foreground border",
    3: "bg-accent text-accent-foreground border-accent",
    4: "bg-primary/10 text-primary border-primary/20",
    5: "bg-destructive/10 text-destructive border-destructive/20",
  };
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium ${colors[value] ?? ""}`}
    >
      <span className="font-mono">{value}</span>
      {opt ? shortLabel(opt.label) : ""}
    </span>
  );
}
