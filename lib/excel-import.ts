export interface ExcelColumnSpec {
  key: string;
  label: string;
  required?: boolean;
  description: string;
  example?: string;
}

export interface ExcelTemplateConfig {
  fileName: string;
  sheetName: string;
  columns: ExcelColumnSpec[];
  referenceNotes?: Array<{ title: string; values: string[] }>;
}

export interface ParsedExcelRow {
  rowNumber: number;
  raw: Record<string, string>;
}

export function normalizeHeaderKey(header: string): string {
  return header
    .trim()
    .toLowerCase()
    .replace(/\*+$/g, "")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "");
}

export async function downloadExcelTemplate(
  config: ExcelTemplateConfig
): Promise<void> {
  const XLSX = await import("xlsx");

  const headers = config.columns.map((c) => (c.required ? `${c.key}*` : c.key));
  const sampleRow = config.columns.map((c) => c.example ?? "");

  const mainSheet = XLSX.utils.aoa_to_sheet([headers, sampleRow]);
  mainSheet["!cols"] = config.columns.map((c) => ({
    wch: Math.max(c.key.length + 4, (c.example ?? "").length + 4, 18),
  }));

  const guideRows: string[][] = [
    ["Kolom", "Wajib", "Keterangan", "Contoh"],
    ...config.columns.map((c) => [
      c.key,
      c.required ? "Ya" : "Opsional",
      c.description,
      c.example ?? "-",
    ]),
  ];

  if (config.referenceNotes && config.referenceNotes.length > 0) {
    guideRows.push(["", "", "", ""]);
    guideRows.push(["Referensi Data Aktif", "Daftar Nilai Valid", "", ""]);
    for (const ref of config.referenceNotes) {
      guideRows.push([
        ref.title,
        ref.values.length > 0 ? ref.values.join(", ") : "(Belum ada data)",
        "",
        "",
      ]);
    }
  }

  const guideSheet = XLSX.utils.aoa_to_sheet(guideRows);
  guideSheet["!cols"] = [{ wch: 24 }, { wch: 14 }, { wch: 48 }, { wch: 24 }];

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, mainSheet, config.sheetName);
  XLSX.utils.book_append_sheet(wb, guideSheet, "Panduan");

  const safeName = config.fileName.endsWith(".xlsx")
    ? config.fileName
    : `${config.fileName}.xlsx`;
  XLSX.writeFile(wb, safeName);
}

export async function parseExcelRows(file: File): Promise<ParsedExcelRow[]> {
  const XLSX = await import("xlsx");
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: "array" });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) {
    return [];
  }

  const worksheet = workbook.Sheets[firstSheetName];
  const matrix = XLSX.utils.sheet_to_json<unknown[]>(worksheet, {
    header: 1,
    defval: "",
    raw: false,
  });

  if (matrix.length < 2) {
    return [];
  }

  const headerRow = (matrix[0] || []).map((cell) =>
    normalizeHeaderKey(String(cell ?? ""))
  );

  const parsed: ParsedExcelRow[] = [];
  for (let i = 1; i < matrix.length; i++) {
    const rowCells = matrix[i] || [];
    const record: Record<string, string> = {};
    let hasValue = false;

    for (let c = 0; c < headerRow.length; c++) {
      const key = headerRow[c];
      if (!key) continue;
      const val = String(rowCells[c] ?? "").trim();
      if (val !== "") {
        hasValue = true;
      }
      record[key] = val;
    }

    if (hasValue) {
      parsed.push({
        rowNumber: i + 1,
        raw: record,
      });
    }
  }

  return parsed;
}
