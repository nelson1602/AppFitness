/**
 * One CSV cell (RFC 4180). A value that a spreadsheet would run as a formula
 * (leading = + - @, tab or carriage return) gets a leading apostrophe, so an
 * email or username can never execute in Excel or Sheets (CSV injection).
 */
export function csvCell(value: string | number | boolean | null): string {
  if (value === null) return '';
  let text = String(value);
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
