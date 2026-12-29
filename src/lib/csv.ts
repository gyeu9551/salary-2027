/*!
 * Finboard — CSV export helper
 * src/lib/csv.ts
 *
 * Pure serialisation (testable in Node) plus a tiny browser download helper.
 * Cells are RFC 4180 quoted; the download prepends a UTF-8 BOM so Excel reads
 * symbols such as ₩ and € correctly.
 */

export const CSV_BOM = "\uFEFF";

/** Quote a single CSV cell when it contains a comma, quote or line break. */
export function escapeCsvCell(value: unknown): string {
  const text = value === null || value === undefined ? "" : String(value);
  if (/[",\r\n]/.test(text)) {
    return `"${text.replace(/"/g, '""')}"`;
  }
  return text;
}

/** Serialise a header row + rows to CSV text (CRLF line endings, no BOM). */
export function toCsv(columns: string[], rows: (string | number)[][]): string {
  const lines = [columns, ...rows].map((row) => row.map(escapeCsvCell).join(","));
  return lines.join("\r\n");
}

/** "Studio mortgage — 30-year fixed" → "studio-mortgage-30-year-fixed" */
export function csvFilename(title: string, fallback = "finboard-export"): string {
  const slug = title
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
  return `${slug || fallback}.csv`;
}

/** Build a downloadable CSV string with BOM included. */
export function csvDownloadBody(columns: string[], rows: (string | number)[][]): string {
  return CSV_BOM + toCsv(columns, rows);
}

/** Trigger a browser download of the CSV. No-op outside the browser. */
export function downloadCsv(filename: string, columns: string[], rows: (string | number)[][]): void {
  if (typeof window === "undefined") return;
  const body = csvDownloadBody(columns, rows);
  const blob = new Blob([body], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  link.style.display = "none";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
