import {formatDateInput, parseDateInput} from '../src/utils/dateInput';

describe('formatDateInput', () => {
  it('inserts the slashes while typing', () => {
    expect(formatDateInput('1')).toBe('1');
    expect(formatDateInput('1211')).toBe('12/11');
    expect(formatDateInput('12112026')).toBe('12/11/2026');
  });

  it('ignores anything that is not a digit', () => {
    expect(formatDateInput('12/11/2026')).toBe('12/11/2026');
    expect(formatDateInput('12-11-2026')).toBe('12/11/2026');
  });
});

describe('parseDateInput', () => {
  it('converts a complete date to ISO', () => {
    expect(parseDateInput('21/11/2026')).toEqual({
      ok: true,
      iso: '2026-11-21',
    });
  });

  it('rejects an incomplete date', () => {
    expect(parseDateInput('21/11')).toMatchObject({ok: false});
  });

  it('rejects a day that does not exist in that month', () => {
    expect(parseDateInput('31/02/2026')).toMatchObject({ok: false});
  });

  it('rejects a date in the future', () => {
    const nextYear = new Date().getFullYear() + 1;
    expect(parseDateInput(`01/01/${nextYear}`)).toMatchObject({ok: false});
  });
});
