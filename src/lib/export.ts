import { Journal } from "@/src/data/journals";
import { showAlert } from "@/src/lib/alert";
import { formatAuthorList, formatFeeText, formatPublishMonths, indexLabel } from "@/src/lib/format";
import { Research } from "@/src/types/research";
import { File, Paths } from "expo-file-system";
import { Platform, Share } from "react-native";

export type ExportFormat = "csv" | "excel";

type Translator = (key: string, params?: Record<string, string | number>) => string;

function csvCell(value: string): string {
  const s = String(value ?? "");
  return `"${s.replace(/"/g, '""')}"`;
}

function xmlEscape(value: string): string {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function buildCsv(rows: string[][]): string {
  // BOM UTF-8 agar karakter Indonesia/Unicode terbaca benar saat dibuka di Microsoft Excel.
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function buildExcelXml(rows: string[][], colWidths: number[]): string {
  const cols = colWidths.map((w) => `<Column ss:Width="${w}"/>`).join("");

  const xmlRows = rows
    .map((row, rowIdx) => {
      const style = rowIdx === 0 ? ' ss:StyleID="Header"' : "";
      const cells = row
        .map(
          (cell) =>
            `<Cell${style}><Data ss:Type="String">${xmlEscape(cell)}</Data></Cell>`,
        )
        .join("");
      return `<Row>${cells}</Row>`;
    })
    .join("");

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<?mso-application progid="Excel.Sheet"?>',
    '<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet"',
    ' xmlns:o="urn:schemas-microsoft-com:office:office"',
    ' xmlns:x="urn:schemas-microsoft-com:office:excel"',
    ' xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">',
    "<Styles>",
    '<Style ss:ID="Header"><Font ss:Bold="1" ss:Color="#1F3F6E"/><Interior ss:Color="#EAF3FB" ss:Pattern="Solid"/></Style>',
    "</Styles>",
    '<Worksheet ss:Name="UIBScholar">',
    `<Table>${cols}${xmlRows}</Table>`,
    "</Worksheet>",
    "</Workbook>",
  ].join("");
}

async function deliverExport(
  rows: string[][],
  colWidths: number[],
  format: ExportFormat,
  baseName: string,
): Promise<void> {
  const isCsv = format === "csv";
  const content = isCsv ? buildCsv(rows) : buildExcelXml(rows, colWidths);
  const filename = `${baseName}.${isCsv ? "csv" : "xls"}`;
  const mimeType = isCsv
    ? "text/csv;charset=utf-8;"
    : "application/vnd.ms-excel;charset=utf-8;";

  if (Platform.OS === "web" && typeof document !== "undefined") {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    return;
  }

  // Native (iOS / Android): simpan ke cache lalu bagikan / buka lewat aplikasi spreadsheet.
  try {
    const file = new File(Paths.cache, filename);
    file.create({ overwrite: true });
    await file.write(content);

    if (Platform.OS === "ios") {
      await Share.share({ url: file.uri, title: filename });
      return;
    }

    if (await file.canPreview()) {
      await file.preview();
      return;
    }

    await Share.share({ message: buildCsv(rows), title: filename });
  } catch {
    await Share.share({ message: buildCsv(rows), title: filename });
  }
}

/**
 * Ekspor daftar penelitian terpilih ke file CSV atau Excel (.xls).
 * Kolom: Judul, Tempat Publikasi, Penulis, Link Publikasi.
 */
export async function exportResearches(
  items: Research[],
  format: ExportFormat,
  t: Translator,
): Promise<void> {
  if (items.length === 0) {
    showAlert(t("Ekspor"), t("Pilih minimal 1 penelitian terlebih dahulu."));
    return;
  }

  const rows: string[][] = [
    [t("Judul"), t("Tempat Publikasi"), t("Penulis"), t("Link Publikasi")],
    ...items.map((item) => [
      item.title,
      item.journal,
      formatAuthorList(item.author, item.authors),
      item.link,
    ]),
  ];

  await deliverExport(rows, [320, 220, 200, 220], format, "uibscholar-penelitian");
}

/**
 * Ekspor daftar jurnal terpilih ke file CSV atau Excel (.xls).
 * Kolom: Nama Jurnal, Indeks, Penerbit, Cakupan, Bulan Terbit, Biaya Publikasi, Link Publikasi.
 */
export async function exportJournals(
  items: Journal[],
  format: ExportFormat,
  t: Translator,
): Promise<void> {
  if (items.length === 0) {
    showAlert(t("Ekspor"), t("Pilih minimal 1 jurnal terlebih dahulu."));
    return;
  }

  const rows: string[][] = [
    [
      t("Nama Jurnal"),
      t("Indeks"),
      t("Penerbit"),
      t("Cakupan"),
      t("Bulan Terbit"),
      t("Biaya Publikasi"),
      t("Link Publikasi"),
    ],
    ...items.map((j) => [
      j.name,
      indexLabel(j.index),
      j.publisher,
      t(j.scope),
      formatPublishMonths(j.publishMonths, t),
      formatFeeText(j.feeAmount, j.feeCurrency, t),
      j.website ?? "-",
    ]),
  ];

  await deliverExport(rows, [260, 100, 200, 180, 220, 140, 220], format, "uibscholar-jurnal");
}
