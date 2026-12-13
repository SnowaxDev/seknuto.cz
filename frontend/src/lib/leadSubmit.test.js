import {
  LEAD_TIMEOUT_MS, SLOW_HINT_MS, newClientRequestId, classifySubmitError, submitErrorText, SUBMIT_ERROR_TEXT,
} from './leadSubmit';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

describe('newClientRequestId', () => {
  test('vrací UUID v4 kratší než 64 znaků a pokaždé jiné', () => {
    const a = newClientRequestId();
    const b = newClientRequestId();
    expect(a).toMatch(UUID_RE);
    expect(a.length).toBeLessThanOrEqual(64);
    expect(a).not.toBe(b);
  });

  test('funguje i bez crypto.randomUUID (starší prohlížeč, http)', () => {
    const original = globalThis.crypto;
    try {
      Object.defineProperty(globalThis, 'crypto', { value: undefined, configurable: true, writable: true });
      expect(newClientRequestId()).toMatch(UUID_RE);
      Object.defineProperty(globalThis, 'crypto', {
        value: { getRandomValues: (arr) => { arr.fill(7); return arr; } }, configurable: true, writable: true,
      });
      expect(newClientRequestId()).toMatch(UUID_RE);
    } finally {
      Object.defineProperty(globalThis, 'crypto', { value: original, configurable: true, writable: true });
    }
  });
});

describe('classifySubmitError', () => {
  test('timeout axiosu', () => {
    expect(classifySubmitError({ code: 'ECONNABORTED', message: 'timeout of 45000ms exceeded' })).toBe('timeout');
    expect(classifySubmitError({ code: 'ETIMEDOUT', message: '' })).toBe('timeout');
    expect(classifySubmitError({ response: { status: 504 } })).toBe('timeout');
  });

  test('bez odpovědi = síť', () => {
    expect(classifySubmitError({ code: 'ERR_NETWORK', message: 'Network Error' })).toBe('network');
  });

  test('4xx = údaje, 5xx a 429 = server', () => {
    expect(classifySubmitError({ response: { status: 422 } })).toBe('validation');
    expect(classifySubmitError({ response: { status: 500 } })).toBe('server');
    expect(classifySubmitError({ response: { status: 429 } })).toBe('server');
    expect(classifySubmitError(undefined)).toBe('server');
  });
});

describe('texty a limity', () => {
  test('každý druh chyby má českou hlášku, neznámý spadne na obecnou', () => {
    for (const kind of ['timeout', 'network', 'validation', 'server']) {
      expect(submitErrorText(kind)).toBe(SUBMIT_ERROR_TEXT[kind]);
    }
    expect(submitErrorText('nesmysl')).toBe(SUBMIT_ERROR_TEXT.server);
  });

  test('formuláře čekají déle než globálních 15 s', () => {
    expect(LEAD_TIMEOUT_MS).toBe(45000);
    expect(SLOW_HINT_MS).toBeLessThan(LEAD_TIMEOUT_MS);
  });
});
