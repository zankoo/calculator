import type { HistoryItem } from '../types';

export interface ExportedHistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  datetime: string;
}

function formatTimestamp(timestamp: number): string {
  return new Date(timestamp).toISOString();
}

function transformForExport(history: HistoryItem[]): ExportedHistoryItem[] {
  return history.map((item) => ({
    id: item.id,
    expression: item.expression,
    result: item.result,
    timestamp: item.timestamp,
    datetime: formatTimestamp(item.timestamp),
  }));
}

function escapeCSVField(field: string): string {
  if (field.includes(',') || field.includes('"') || field.includes('\n')) {
    return `"${field.replace(/"/g, '""')}"`;
  }
  return field;
}

export function exportHistoryToCSV(history: HistoryItem[]): string {
  if (history.length === 0) {
    return '';
  }

  const headers = ['id', 'expression', 'result', 'timestamp', 'datetime'];
  const headerRow = headers.join(',');

  const dataRows = transformForExport(history).map((item) =>
    [
      escapeCSVField(item.id),
      escapeCSVField(item.expression),
      escapeCSVField(item.result),
      item.timestamp.toString(),
      escapeCSVField(item.datetime),
    ].join(',')
  );

  return [headerRow, ...dataRows].join('\n');
}

export function exportHistoryToJSON(history: HistoryItem[]): string {
  const exportData = transformForExport(history);
  return JSON.stringify(exportData, null, 2);
}

export function downloadFile(content: string, filename: string, mimeType: string): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadHistoryAsCSV(history: HistoryItem[]): void {
  const csv = exportHistoryToCSV(history);
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadFile(csv, `calculator-history-${timestamp}.csv`, 'text/csv;charset=utf-8;');
}

export function downloadHistoryAsJSON(history: HistoryItem[]): void {
  const json = exportHistoryToJSON(history);
  const timestamp = new Date().toISOString().slice(0, 10);
  downloadFile(json, `calculator-history-${timestamp}.json`, 'application/json');
}
