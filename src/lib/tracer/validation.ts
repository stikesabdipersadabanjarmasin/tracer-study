import { TRACER_SECTIONS, isFieldRequired, isFieldVisible, type FieldDef } from "./config";

export interface ValidationError {
  code: string;
  label: string;
  message: string;
}

function isEmpty(v: unknown) {
  return v === undefined || v === null || v === "";
}

export function validateAll(values: Record<string, unknown>): ValidationError[] {
  const errors: ValidationError[] = [];
  const visit = (f: FieldDef) => {
    if (!isFieldVisible(f, values)) return;
    if (f.type === "scale-pair" && f.pair) {
      // optional by default; no required check unless requiredIf set
      return;
    }
    if (f.type === "checkbox-group" && f.items) {
      // checkbox groups are optional by default
      return;
    }
    const required = isFieldRequired(f, values);
    if (required && isEmpty(values[f.code])) {
      errors.push({ code: f.code, label: f.label, message: "Wajib diisi" });
    }
    if (f.type === "email" && !isEmpty(values[f.code])) {
      const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(values[f.code]));
      if (!ok) errors.push({ code: f.code, label: f.label, message: "Format email tidak valid" });
    }
    if ((f.type === "integer" || f.type === "number") && !isEmpty(values[f.code])) {
      const n = Number(values[f.code]);
      if (Number.isNaN(n)) errors.push({ code: f.code, label: f.label, message: "Harus berupa angka" });
      if (f.min !== undefined && n < f.min) errors.push({ code: f.code, label: f.label, message: `Minimum ${f.min}` });
      if (f.max !== undefined && n > f.max) errors.push({ code: f.code, label: f.label, message: `Maksimum ${f.max}` });
    }
  };
  for (const s of TRACER_SECTIONS) for (const f of s.fields) visit(f);
  return errors;
}

export function validateSection(sectionId: string, values: Record<string, unknown>): ValidationError[] {
  const sec = TRACER_SECTIONS.find((s) => s.id === sectionId);
  if (!sec) return [];
  const errs: ValidationError[] = [];
  for (const f of sec.fields) {
    if (!isFieldVisible(f, values)) continue;
    if (f.type === "scale-pair" || f.type === "checkbox-group") continue;
    const required = isFieldRequired(f, values);
    if (required && isEmpty(values[f.code])) {
      errs.push({ code: f.code, label: f.label, message: "Wajib diisi" });
    }
  }
  return errs;
}
