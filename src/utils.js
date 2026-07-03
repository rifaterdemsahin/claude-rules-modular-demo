/**
 * utils.js — Helpers for formatting, latency simulation, and metrics display
 */

/**
 * Sleep for a given number of milliseconds
 * @param {number} ms
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Format a number with comma separators
 * @param {number} n
 * @returns {string}
 */
export function formatNumber(n) {
  return n.toLocaleString('en-US');
}

/**
 * Center text within a given width
 * @param {string} text
 * @param {number} width
 * @returns {string}
 */
export function centerText(text, width) {
  const pad = Math.max(0, width - text.length);
  const left = Math.floor(pad / 2);
  const right = pad - left;
  return ' '.repeat(left) + text + ' '.repeat(right);
}

/**
 * Build an ASCII table
 * @param {string[]} headers
 * @param {string[][]} rows
 * @param {number[]} colWidths
 * @returns {string}
 */
export function buildTable(headers, rows, colWidths) {
  const separator = '+' + colWidths.map(w => '─'.repeat(w + 2)).join('+') + '+';
  const headerRow = '|' + headers.map((h, i) => ` ${h.padEnd(colWidths[i])} `).join('|') + '|';

  const dataRows = rows.map(row =>
    '|' + row.map((cell, i) => ` ${cell.padEnd(colWidths[i])} `).join('|') + '|'
  );

  return [separator, headerRow, separator, ...dataRows, separator].join('\n');
}
