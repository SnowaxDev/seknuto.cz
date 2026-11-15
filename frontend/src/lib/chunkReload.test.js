import { isChunkError, reloadForNewVersion } from './chunkReload';

describe('obnova po novém nasazení', () => {
  const reload = jest.fn();
  beforeAll(() => {
    delete window.location;
    window.location = { reload };
  });
  beforeEach(() => { reload.mockClear(); sessionStorage.clear(); });

  test('pozná chybu načtení kódu', () => {
    expect(isChunkError(new Error('Loading chunk 256 failed.'))).toBe(true);
    expect(isChunkError({ name: 'ChunkLoadError', message: '' })).toBe(true);
    expect(isChunkError(new Error('Cannot read properties of null'))).toBe(false);
  });

  test('obnoví stránku i při dalším nasazení, ale ne v rychlé smyčce', () => {
    expect(reloadForNewVersion()).toBe(true);
    expect(reloadForNewVersion()).toBe(false); // hned znovu ne
    expect(reload).toHaveBeenCalledTimes(1);
    // o minutu později (další nasazení ve stejné relaci) znovu ano
    sessionStorage.setItem('sk_chunk_reload_at', String(Date.now() - 60000));
    expect(reloadForNewVersion()).toBe(true);
    expect(reload).toHaveBeenCalledTimes(2);
  });
});
