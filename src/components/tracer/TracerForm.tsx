import { useMemo, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { TRACER_SECTIONS, isFieldVisible, type FieldDef } from "@/lib/tracer/config";
import { FieldRenderer } from "./FieldRenderer";
import { Button } from "@/components/ui/button";
import { validateAll, validateSection } from "@/lib/tracer/validation";
import { addSubmission } from "@/lib/tracer/storage";
import { toast } from "sonner";
import { Check, ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

// Build initial values from defaultValue in field definitions
function buildInitialValues(): Record<string, unknown> {
  const values: Record<string, unknown> = {};
  TRACER_SECTIONS.forEach((section) => {
    section.fields.forEach((field: FieldDef) => {
      if (field.defaultValue !== undefined) {
        values[field.code] = field.defaultValue;
      }
    });
  });
  return values;
}

export function TracerForm() {
  const navigate = useNavigate();
  const [values, setValues] = useState<Record<string, unknown>>(buildInitialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [step, setStep] = useState(0);

  // Filter sections that are visible (work/study sections hide based on f8)
  const visibleSections = useMemo(() => {
    return TRACER_SECTIONS.filter((sec) => {
      if (sec.id === "work") return values.f8 === 1 || values.f8 === 3;
      if (sec.id === "study") return values.f8 === 4;
      if (sec.id === "relevance") return values.f8 === 1;
      if (sec.id === "search") return values.f8 === 1 || values.f8 === 5;
      if (sec.id === "mismatch") return values.f8 === 1;
      return true;
    });
  }, [values.f8]);

  const current = visibleSections[step];
  const isLast = step === visibleSections.length - 1;
  const currentSectionErrors = useMemo(
    () => validateSection(current.id, values),
    [current.id, values],
  );
  const canProceed = currentSectionErrors.length === 0;

  const setValue = (code: string, value: unknown) => {
    setValues((prev) => ({ ...prev, [code]: value }));
    setErrors((prev) => {
      if (!prev[code]) return prev;
      const { [code]: _omit, ...rest } = prev;
      return rest;
    });
  };

  const handleNext = () => {
    const errs = validateSection(current.id, values);
    if (errs.length) {
      const map: Record<string, string> = {};
      errs.forEach((e) => (map[e.code] = e.message));
      setErrors((p) => ({ ...p, ...map }));
      toast.error(`${errs.length} bidang wajib belum diisi pada langkah ini`);
      return;
    }
    setStep((s) => Math.min(s + 1, visibleSections.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleStepJump = (i: number) => {
    if (i === step) return;
    if (i < step) {
      setStep(i);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    for (let k = step; k < i; k++) {
      const errs = validateSection(visibleSections[k].id, values);
      if (errs.length) {
        const map: Record<string, string> = {};
        errs.forEach((e) => (map[e.code] = e.message));
        setErrors((p) => ({ ...p, ...map }));
        toast.error(
          `Lengkapi langkah "${visibleSections[k].title.split("(")[0].trim()}" terlebih dahulu`,
        );
        setStep(k);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
    }
    setStep(i);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handlePrev = () => {
    setStep((s) => Math.max(s - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSubmit = () => {
    const errs = validateAll(values);
    if (errs.length) {
      const map: Record<string, string> = {};
      errs.forEach((e) => (map[e.code] = e.message));
      setErrors(map);
      toast.error(`${errs.length} kesalahan validasi. Periksa kembali form.`);
      // Jump to first section containing an error
      const firstCode = errs[0].code;
      const idx = visibleSections.findIndex((s) => s.fields.some((f) => f.code === firstCode));
      if (idx >= 0) setStep(idx);
      return;
    }
    addSubmission(values);
    toast.success("Data tracer study berhasil dikirim!");
    navigate({ to: "/admin" });
  };

  return (
    <div className="mx-auto max-w-4xl">
      {/* Stepper */}
      <ol className="flex flex-wrap gap-1 mb-6 overflow-x-auto pb-2">
        {visibleSections.map((s, i) => (
          <li key={s.id}>
            <button
              type="button"
              onClick={() => handleStepJump(i)}
              className={cn(
                "flex items-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap",
                i === step
                  ? "bg-primary text-primary-foreground shadow-elegant"
                  : i < step
                    ? "bg-success/15 text-success-foreground border border-success/30"
                    : "bg-muted text-muted-foreground hover:bg-accent",
              )}
            >
              <span
                className={cn(
                  "flex h-5 w-5 items-center justify-center rounded-full text-[10px]",
                  i === step ? "bg-primary-foreground text-primary" : "bg-background/40",
                )}
              >
                {i < step ? <Check className="h-3 w-3" /> : i + 1}
              </span>
              {s.title.split("(")[0].trim()}
            </button>
          </li>
        ))}
      </ol>

      {/* Section card */}
      <div className="rounded-2xl border bg-card shadow-card overflow-hidden">
        <header className="border-b bg-gradient-to-br from-muted/50 to-card px-6 py-5">
          <div className="text-xs font-medium text-primary uppercase tracking-wider">
            Langkah {step + 1} dari {visibleSections.length}
          </div>
          <h2 className="mt-1 text-xl font-semibold text-foreground">{current.title}</h2>
          {current.description && (
            <p className="mt-1 text-sm text-muted-foreground">{current.description}</p>
          )}
        </header>
        <div className="p-6 space-y-5">
          {current.fields.map((f) =>
            isFieldVisible(f, values) ? (
              <FieldRenderer
                key={f.code}
                field={f}
                values={values}
                setValue={setValue}
                error={errors[f.code]}
              />
            ) : null,
          )}
        </div>
        <footer className="flex items-center justify-between gap-3 border-t bg-muted/30 px-6 py-4">
          <Button variant="ghost" onClick={handlePrev} disabled={step === 0}>
            <ChevronLeft className="h-4 w-4" /> Sebelumnya
          </Button>
          <div className="text-xs text-muted-foreground">
            <Link to="/admin" className="hover:text-foreground underline-offset-4 hover:underline">
              Lihat dashboard admin
            </Link>
          </div>
          {isLast ? (
            <Button onClick={handleSubmit} className="shadow-elegant">
              Kirim Tracer Study
            </Button>
          ) : (
            <Button
              onClick={handleNext}
              disabled={!canProceed}
              title={!canProceed ? "Lengkapi bidang wajib pada langkah ini" : undefined}
            >
              Lanjut <ChevronRight className="h-4 w-4" />
            </Button>
          )}
        </footer>
      </div>
    </div>
  );
}
