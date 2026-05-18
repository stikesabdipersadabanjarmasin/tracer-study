// Template-based Excel export using ExcelJS.
// Uses the official Kemendiktisaintek template at /templates/tracer_template.xlsx.
// Maps each internal field code to the exact header in row 1 of the template.

import ExcelJS from "exceljs";
import type { Submission } from "./storage";

const TEMPLATE_URL = "/templates/tracer_template.xlsx";

// Map internal field code -> exact header in template row 1.
// Identity fields use the official human-readable headers; questionnaire fields
// (f8, f502, ...) match their template headers 1:1.
const CODE_TO_HEADER: Record<string, string> = {
  // Identity
  "Kode Pt": "Kode Pt",
  "Kode Prodi": "Kode Prodi",
  "Nomor Mhs": "Nomor Mhs",
  "Nama": "Nama",
  "Hp": "Hp",
  "Email": "Email",
  "Tahun Lulus": "Tahun Lulus",
  "NIK": "NIK",
  "NPWP": "NPWP",
};

// All other f-codes map to themselves
const F_CODES = [
  "f8","f502","f505","f5a1","f5a2","f1101","f1102","f5b","f5c","f5d",
  "f18a","f18b","f18c","f18d","f1201","f1202","f14","f15",
  "f1761","f1762","f1763","f1764","f1765","f1766","f1767","f1768","f1769","f1770","f1771","f1772","f1773","f1774",
  "f21","f22","f23","f24","f25","f26","f27",
  "f301","f302","f303",
  "f401","f402","f403","f404","f405","f406","f407","f408","f409","f410","f411","f412","f413","f414","f415","f416",
  "f6","f7","f7a","f1001","f1002",
  "f1601","f1602","f1603","f1604","f1605","f1606","f1607","f1608","f1609","f1610","f1611","f1612","f1613","f1614",
];
for (const c of F_CODES) CODE_TO_HEADER[c] = c;

export function getAllFieldCodes(): string[] {
  return Object.keys(CODE_TO_HEADER);
}

// Codes that must be written as numbers
const NUMERIC_CODES = new Set([
  "Tahun Lulus",
  "f8", "f502", "f505", "f1101", "f5d", "f18a", "f1201", "f14", "f15",
  "f1761","f1762","f1763","f1764","f1765","f1766","f1767","f1768","f1769","f1770","f1771","f1772","f1773","f1774",
  "f21","f22","f23","f24","f25","f26","f27",
  "f301","f302","f303",
  "f401","f402","f403","f404","f405","f406","f407","f408","f409","f410","f411","f412","f413","f414","f415",
  "f6","f7","f7a","f1001",
  "f1601","f1602","f1603","f1604","f1605","f1606","f1607","f1608","f1609","f1610","f1611","f1612","f1613",
]);
// Province/city codes are 5/6-digit identifiers — keep as STRING to preserve leading zeros.
const STRING_CODES = new Set(["f5a1", "f5a2", "Kode Pt", "Kode Prodi", "Nomor Mhs", "NIK", "NPWP", "Hp"]);
const DATE_CODES = new Set(["f18d"]);

function coerceValue(code: string, value: unknown): unknown {
  if (value === undefined || value === null || value === "") return null;
  if (DATE_CODES.has(code)) {
    const d = new Date(String(value));
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (STRING_CODES.has(code)) return String(value);
  if (NUMERIC_CODES.has(code)) {
    const n = Number(value);
    return Number.isNaN(n) ? null : n;
  }
  return value;
}

async function tryLoadTemplate(): Promise<ExcelJS.Workbook | null> {
  if (typeof fetch === "undefined") return null;
  try {
    const res = await fetch(TEMPLATE_URL);
    if (!res.ok) return null;
    const buf = await res.arrayBuffer();
    if (buf.byteLength < 100) return null;
    const wb = new ExcelJS.Workbook();
    await wb.xlsx.load(buf);
    return wb;
  } catch {
    return null;
  }
}

function buildFallback(): ExcelJS.Workbook {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet("upload");
  ws.addRow(Object.values(CODE_TO_HEADER));
  ws.getRow(1).font = { bold: true };
  return wb;
}

function buildHeaderMap(ws: ExcelJS.Worksheet): Map<string, number> {
  const map = new Map<string, number>();
  const row = ws.getRow(1);
  row.eachCell({ includeEmpty: false }, (cell, col) => {
    const text = String(cell.value ?? "").trim().toLowerCase();
    if (text) map.set(text, col);
  });
  return map;
}

export interface ExportResult {
  blob: Blob;
  usedTemplate: boolean;
  unmappedCodes: string[];
}

export async function exportToExcel(submissions: Submission[]): Promise<ExportResult> {
  let wb = await tryLoadTemplate();
  const usedTemplate = !!wb;
  if (!wb) wb = buildFallback();

  const ws = wb.worksheets[0];
  const headerMap = buildHeaderMap(ws);

  // Find next empty row after header
  let writeRow = 2;
  while (ws.getRow(writeRow).hasValues) writeRow++;

  const unmapped = new Set<string>();

  for (const sub of submissions) {
    const row = ws.getRow(writeRow++);
    for (const code of Object.keys(CODE_TO_HEADER)) {
      const header = CODE_TO_HEADER[code];
      const col = headerMap.get(header.toLowerCase());
      if (!col) {
        unmapped.add(code);
        continue;
      }
      const v = coerceValue(code, sub.data[code]);
      if (v !== null) row.getCell(col).value = v as ExcelJS.CellValue;
    }
    row.commit();
  }

  const buf = await wb.xlsx.writeBuffer();
  const blob = new Blob([buf], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  return { blob, usedTemplate, unmappedCodes: Array.from(unmapped) };
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
