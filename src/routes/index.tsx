import { createFileRoute, Link } from "@tanstack/react-router";
import { TracerForm } from "@/components/tracer/TracerForm";
import { GraduationCap, FileSpreadsheet, ShieldCheck } from "lucide-react";

export const Route = createFileRoute("/")({
  component: Index,
  head: () => ({
    meta: [
      { title: "Tracer Study Alumni — STIKES AP Banjarmasin" },
      {
        name: "description",
        content:
          "Formulir Tracer Study Alumni sesuai standar LLDIKTI.",
      },
    ],
  }),
});

function Index() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      <header className="border-b bg-card/80 backdrop-blur sticky top-0 z-10">
        <div className="mx-auto max-w-6xl flex items-center justify-between px-4 py-3">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-[oklch(0.55_0.18_220)] text-primary-foreground shadow-elegant">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <div className="text-sm font-semibold leading-tight">Tracer Study</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">
                STIKES AP
              </div>
            </div>
          </Link>
          <Link
            to="/admin"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Admin Dashboard →
          </Link>
        </div>
      </header>

      <section className="mx-auto max-w-4xl px-4 pt-10 pb-6 text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
          <ShieldCheck className="h-3 w-3 text-primary" /> Sesuai standar Kemendiktisaintek
        </div>
        <h1 className="mt-4 text-3xl md:text-4xl font-bold tracking-tight">
          Kuesioner Tracer Study Alumni STIKES Abdi Persada Banjarmasin
        </h1>
        <p className="mt-3 text-muted-foreground max-w-2xl mx-auto">
          Bantu kami memetakan jejak karier alumni STIKES ABDI PERSADA BANJARMASIN.
        </p>
        <div className="mt-4 inline-flex items-center gap-2 text-xs text-muted-foreground">
          <FileSpreadsheet className="h-3.5 w-3.5" />
          Logika kondisional otomatis menyesuaikan pertanyaan berdasarkan status Anda
        </div>
      </section>

      <main className="mx-auto max-w-6xl px-4 pb-16">
        <TracerForm />
      </main>

      <footer className="border-t py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Tracer Study System • Field codes resmi LLDIKTI
      </footer>
    </div>
  );
}
