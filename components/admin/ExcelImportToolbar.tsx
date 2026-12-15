"use client";

import { ChangeEvent, useRef, useState } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import {
  downloadExcelTemplate,
  ExcelTemplateConfig,
  parseExcelRows,
} from "@/lib/excel-import";

export type RowValidationResult<TPayload> =
  | { ok: true; payload: TPayload; summary: string }
  | { ok: false; error: string; summary?: string };

interface PreviewRow<TPayload> {
  rowNumber: number;
  summary: string;
  valid: boolean;
  error?: string;
  payload?: TPayload;
}

interface ImportSummary {
  totalAttempted: number;
  succeeded: number;
  failed: Array<{ rowNumber: number; label: string; reason: string }>;
}

interface ExcelImportToolbarProps<TPayload> {
  entityLabel: string;
  templateConfig:
    | ExcelTemplateConfig
    | (() => ExcelTemplateConfig | Promise<ExcelTemplateConfig>);
  prepareContext?: () => Promise<void>;
  mapAndValidateRow: (
    raw: Record<string, string>,
    rowNumber: number
  ) => RowValidationResult<TPayload>;
  submitRow: (payload: TPayload) => Promise<void>;
  onCompleted: (succeededCount: number) => void;
}

export function ExcelImportToolbar<TPayload>({
  entityLabel,
  templateConfig,
  prepareContext,
  mapAndValidateRow,
  submitRow,
  onCompleted,
}: ExcelImportToolbarProps<TPayload>) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isParsing, setIsParsing] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [fileName, setFileName] = useState("");
  const [parseError, setParseError] = useState("");
  const [previewRows, setPreviewRows] = useState<PreviewRow<TPayload>[]>([]);
  const [isImporting, setIsImporting] = useState(false);
  const [progress, setProgress] = useState({ current: 0, total: 0 });
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);

  const handleDownloadTemplate = async () => {
    try {
      setIsDownloading(true);
      const cfg =
        typeof templateConfig === "function"
          ? await templateConfig()
          : templateConfig;
      await downloadExcelTemplate(cfg);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleFileSelected = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setFileName(file.name);
    setParseError("");
    setPreviewRows([]);
    setImportSummary(null);
    setProgress({ current: 0, total: 0 });
    setIsModalOpen(true);
    setIsParsing(true);

    try {
      if (prepareContext) {
        await prepareContext();
      }
      const rows = await parseExcelRows(file);
      if (rows.length === 0) {
        setParseError(
          "Berkas Excel kosong atau tidak memiliki baris data di bawah header."
        );
        return;
      }

      const evaluated: PreviewRow<TPayload>[] = rows.map((row) => {
        const res = mapAndValidateRow(row.raw, row.rowNumber);
        if (res.ok) {
          return {
            rowNumber: row.rowNumber,
            summary: res.summary,
            valid: true,
            payload: res.payload,
          };
        }
        return {
          rowNumber: row.rowNumber,
          summary: res.summary || `Baris ${row.rowNumber}`,
          valid: false,
          error: res.error,
        };
      });

      setPreviewRows(evaluated);
    } catch (err) {
      setParseError(
        err instanceof Error
          ? err.message
          : "Gagal membaca berkas Excel. Pastikan format .xlsx / .xls / .csv valid."
      );
    } finally {
      setIsParsing(false);
    }
  };

  const validRows = previewRows.filter((r) => r.valid && r.payload !== undefined);
  const invalidRows = previewRows.filter((r) => !r.valid);

  const handleStartImport = async () => {
    if (validRows.length === 0 || isImporting) return;

    setIsImporting(true);
    setProgress({ current: 0, total: validRows.length });

    let succeeded = 0;
    const failed: ImportSummary["failed"] = [];

    for (let i = 0; i < validRows.length; i++) {
      const row = validRows[i];
      try {
        await submitRow(row.payload as TPayload);
        succeeded++;
      } catch (err) {
        failed.push({
          rowNumber: row.rowNumber,
          label: row.summary,
          reason: err instanceof Error ? err.message : "Gagal menyimpan data",
        });
      }
      setProgress({ current: i + 1, total: validRows.length });
    }

    setImportSummary({
      totalAttempted: validRows.length,
      succeeded,
      failed,
    });
    setIsImporting(false);
    if (succeeded > 0) {
      onCompleted(succeeded);
    }
  };

  return (
    <>
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => void handleDownloadTemplate()}
          disabled={isDownloading}
          className="inline-flex items-center gap-1.5 rounded-lg border border-line-strong bg-surface-muted px-3 py-2 text-xs font-semibold text-primary-text hover:bg-surface-subtle transition cursor-pointer disabled:opacity-60"
        >
          {isDownloading ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            <Download className="h-3.5 w-3.5" />
          )}
          <span>Template Excel</span>
        </button>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={isParsing}
          className="inline-flex items-center gap-1.5 rounded-lg border border-primary-border bg-primary-soft px-3 py-2 text-xs font-semibold text-primary-text hover:bg-primary-soft-strong transition cursor-pointer disabled:opacity-60"
        >
          <Upload className="h-3.5 w-3.5" />
          <span>Import Excel</span>
        </button>

        <input
          ref={fileInputRef}
          id={`excel-import-${entityLabel.toLowerCase().replace(/\s+/g, "-")}`}
          name={`excel_import_${entityLabel.toLowerCase().replace(/\s+/g, "_")}`}
          type="file"
          accept=".xlsx,.xls,.csv"
          className="sr-only"
          onChange={(e) => void handleFileSelected(e)}
        />
      </div>

      {isModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/75 backdrop-blur-xs p-4"
          onClick={() => !isImporting && setIsModalOpen(false)}
        >
          <div
            className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-line-strong bg-surface shadow-2xl text-ink"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-line bg-surface-muted/70 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary-soft text-primary-text border border-primary-border">
                  <FileSpreadsheet className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-ink-strong">
                    Import Excel {entityLabel}
                  </h3>
                  <p className="text-xs text-ink-muted truncate max-w-md">
                    {fileName || "Pratinjau & validasi data"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                disabled={isImporting}
                onClick={() => setIsModalOpen(false)}
                aria-label="Tutup modal import"
                className="rounded-lg p-1.5 text-ink-muted hover:bg-surface-subtle hover:text-ink-strong transition cursor-pointer disabled:opacity-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
              {isParsing ? (
                <div className="flex flex-col items-center justify-center py-10 text-ink-muted">
                  <Loader2 className="h-7 w-7 animate-spin text-primary-text mb-2" />
                  <p className="text-xs font-medium">Membaca dan memvalidasi berkas Excel...</p>
                </div>
              ) : parseError ? (
                <div className="flex items-start gap-2.5 rounded-xl border border-danger-border bg-danger-soft p-4 text-xs text-danger-strong">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{parseError}</span>
                </div>
              ) : importSummary ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="rounded-xl border border-line bg-app p-3.5">
                      <p className="text-[11px] text-ink-muted">Total Diproses</p>
                      <p className="text-xl font-black text-ink-strong tabular-nums mt-0.5">
                        {importSummary.totalAttempted}
                      </p>
                    </div>
                    <div className="rounded-xl border border-success-border bg-success-soft p-3.5">
                      <p className="text-[11px] text-success">Berhasil Diimpor</p>
                      <p className="text-xl font-black text-success tabular-nums mt-0.5">
                        {importSummary.succeeded}
                      </p>
                    </div>
                    <div className="rounded-xl border border-danger-border bg-danger-soft p-3.5">
                      <p className="text-[11px] text-danger">Gagal</p>
                      <p className="text-xl font-black text-danger-strong tabular-nums mt-0.5">
                        {importSummary.failed.length}
                      </p>
                    </div>
                  </div>

                  {importSummary.failed.length > 0 && (
                    <div className="rounded-xl border border-danger-border bg-app p-4 space-y-2 max-h-52 overflow-y-auto custom-scrollbar">
                      <p className="text-xs font-bold text-danger-strong">
                        Rincian Baris Gagal:
                      </p>
                      {importSummary.failed.map((f, idx) => (
                        <div
                          key={idx}
                          className="text-xs text-ink-body border-b border-line-subtle pb-1.5 last:border-b-0"
                        >
                          <span className="font-semibold text-danger">
                            Baris {f.rowNumber} ({f.label}):
                          </span>{" "}
                          {f.reason}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <>
                  <div className="grid grid-cols-3 gap-3">
                    <div className="rounded-xl border border-line bg-app p-3">
                      <p className="text-[11px] text-ink-muted">Total Baris</p>
                      <p className="text-lg font-black text-ink-strong tabular-nums">
                        {previewRows.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-success-border bg-success-soft p-3">
                      <p className="text-[11px] text-success">Siap Diimpor</p>
                      <p className="text-lg font-black text-success tabular-nums">
                        {validRows.length}
                      </p>
                    </div>
                    <div className="rounded-xl border border-warning-border bg-warning-soft p-3">
                      <p className="text-[11px] text-warning">Perlu Perbaikan</p>
                      <p className="text-lg font-black text-warning-strong tabular-nums">
                        {invalidRows.length}
                      </p>
                    </div>
                  </div>

                  {isImporting && (
                    <div className="rounded-xl border border-primary-border bg-primary-soft p-3.5 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold text-primary-text">
                        <span>Mengimpor data ke server...</span>
                        <span className="tabular-nums">
                          {progress.current} / {progress.total}
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-app">
                        <div
                          className="h-full bg-primary transition-all duration-200"
                          style={{
                            width: `${
                              progress.total > 0
                                ? Math.round((progress.current / progress.total) * 100)
                                : 0
                            }%`,
                          }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="overflow-x-auto custom-scrollbar rounded-xl border border-line max-h-64">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-app border-b border-line text-ink-muted uppercase text-[10px]">
                          <th className="px-3 py-2.5">Baris</th>
                          <th className="px-3 py-2.5">Ringkasan Data</th>
                          <th className="px-3 py-2.5">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-line-subtle">
                        {previewRows.map((row) => (
                          <tr key={row.rowNumber} className="hover:bg-surface-muted/40">
                            <td className="px-3 py-2 font-mono text-ink-muted tabular-nums">
                              #{row.rowNumber}
                            </td>
                            <td className="px-3 py-2 font-medium text-ink">
                              {row.summary}
                            </td>
                            <td className="px-3 py-2">
                              {row.valid ? (
                                <span className="inline-flex items-center gap-1 rounded-full bg-success-soft px-2 py-0.5 text-[10px] font-semibold text-success border border-success-border">
                                  <CheckCircle2 className="h-3 w-3" />
                                  Valid
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 rounded-full bg-danger-soft px-2 py-0.5 text-[10px] font-semibold text-danger border border-danger-border">
                                  <AlertCircle className="h-3 w-3 shrink-0" />
                                  {row.error}
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-end gap-2.5 border-t border-line bg-surface-muted/40 px-6 py-4">
              <button
                type="button"
                disabled={isImporting}
                onClick={() => setIsModalOpen(false)}
                className="rounded-xl border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink-body hover:bg-app transition cursor-pointer disabled:opacity-50"
              >
                {importSummary ? "Tutup" : "Batal"}
              </button>
              {!importSummary && !parseError && !isParsing && (
                <button
                  type="button"
                  disabled={validRows.length === 0 || isImporting}
                  onClick={() => void handleStartImport()}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary hover:bg-primary-hover px-4 py-2 text-xs font-bold text-on-primary transition cursor-pointer disabled:opacity-50"
                >
                  {isImporting && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                  <span>Import {validRows.length} Baris Valid</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
