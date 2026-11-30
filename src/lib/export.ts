import { formatAuthorList } from "@/src/lib/format";
import { Research } from "@/src/types/research";
import { File, Paths } from "expo-file-system";
import { Alert, Platform, Share } from "react-native";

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

function buildRows(items: Research[], t: Translator): string[][] {
  const header = [
    t("Judul"),
    t("Tempat Publikasi"),
    t("Penulis"),
    t("Link Publikasi"),
  ];
  const body = items.map((item) => [
    item.title,
    item.journal,
    formatAuthorList(item.author, item.authors),
    item.link,
  ]);
  return [header, ...body];
}

function buildCsv(rows: string[][]): string {
  // BOM UTF-8 agar karakter Indonesia/Unicode terbaca benar saat dibuka di Microsoft Excel.
  return "\uFEFF" + rows.map((row) => row.map(csvCell).join(",")).join("\r\n");
}

function buildExcelXml(rows: string[][]): string {
  const colWidths = [320, 220, 200, 220]
    .map((w) => `<Column ss:Width="${w}"/>`)
    .join("");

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
    `<Table>${colWidths}${xmlRows}</Table>`,
    "</Worksheet>",
    "</Workbook>",
  ].join("");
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
    Alert.alert(t("Ekspor"), t("Pilih minimal 1 penelitian terlebih dahulu."));
    return;
  }

  const rows = buildRows(items, t);
  const isCsv = format === "csv";
  const content = isCsv ? buildCsv(rows) : buildExcelXml(rows);
  const filename = isCsv ? "uibscholar-penelitian.csv" : "uibscholar-penelitian.xls";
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
    // Fallback terakhir jika preview/filesystem tidak didukung di perangkat tertentu.
    await Share.share({ message: buildCsv(rows), title: filename });
  }
}
