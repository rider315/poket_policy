import {
  formatCurrency,
  formatDate,
  formatFileSize,
  truncateMiddle,
} from '../src/utils/format';

describe('formatDate', () => {
  it('reads an ISO date without shifting for the time zone', () => {
    expect(formatDate('2026-03-12')).toBe('12 Mar 2026');
    expect(formatDate('2026-01-01')).toBe('01 Jan 2026');
  });
});

describe('formatCurrency', () => {
  it('groups digits the Indian way', () => {
    expect(formatCurrency(1000000)).toBe('₹10,00,000');
    expect(formatCurrency(18400)).toBe('₹18,400');
    expect(formatCurrency(950)).toBe('₹950');
  });
});

describe('formatFileSize', () => {
  it('scales bytes into KB and MB', () => {
    expect(formatFileSize(512)).toBe('512 B');
    expect(formatFileSize(824320)).toBe('805 KB');
    expect(formatFileSize(5 * 1024 * 1024)).toBe('5.0 MB');
  });

  it('copes with a size the picker could not report', () => {
    expect(formatFileSize(null)).toBe('--');
  });
});

describe('truncateMiddle', () => {
  it('leaves short names alone', () => {
    expect(truncateMiddle('bill.pdf')).toBe('bill.pdf');
  });

  it('keeps the extension visible on long names', () => {
    const result = truncateMiddle('scan_of_the_hospital_invoice_final.pdf', 26);
    expect(result.endsWith('al.pdf')).toBe(true);
    expect(result.length).toBeLessThanOrEqual(26);
  });
});
