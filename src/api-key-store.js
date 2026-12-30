import fs from 'node:fs';
import path from 'node:path';

const FILE_VERSION = 1;
const MAX_API_KEY_LENGTH = 512;
const INVALID_KEY = 'INVALID_API_KEY';

function invalidKeyError() {
  const error = new Error('Invalid Euler Stream API key');
  error.code = INVALID_KEY;
  return error;
}

export function normalizeApiKey(value) {
  if (typeof value !== 'string') return '';
  const key = value.trim();
  if (!key) return '';
  if (key.length > MAX_API_KEY_LENGTH || /[\r\n\0]/.test(key)) throw invalidKeyError();
  return key;
}

// Stores one Euler Stream API key encrypted with Electron's safeStorage
// (DPAPI on Windows). No plaintext fallback is written to disk; if secure
// storage is unavailable the caller can still keep the key for this session.
export function createApiKeyStore(filePath, safeStorage) {
  const canEncrypt = () => Boolean(safeStorage?.isEncryptionAvailable?.());

  return {
    load() {
      try {
        const parsed = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        if (parsed?.version !== FILE_VERSION || typeof parsed.encryptedKey !== 'string' || !canEncrypt()) return '';
        return normalizeApiKey(safeStorage.decryptString(Buffer.from(parsed.encryptedKey, 'base64')));
      } catch {
        return '';
      }
    },

    save(rawKey) {
      const key = normalizeApiKey(rawKey);
      if (!key) throw invalidKeyError();
      if (!canEncrypt()) {
        // Do not leave an older stored key behind when the new key cannot be persisted.
        try { fs.rmSync(filePath, { force: true }); } catch {}
        return { persisted: false };
      }
      const dir = path.dirname(filePath);
      const tempPath = `${filePath}.${process.pid}.tmp`;
      try {
        fs.mkdirSync(dir, { recursive: true });
        const encryptedKey = safeStorage.encryptString(key).toString('base64');
        fs.writeFileSync(tempPath, `${JSON.stringify({ version: FILE_VERSION, encryptedKey })}\n`, { encoding: 'utf8', mode: 0o600 });
        fs.renameSync(tempPath, filePath);
        return { persisted: true };
      } catch (error) {
        try { fs.rmSync(tempPath, { force: true }); } catch {}
        throw error;
      }
    },

    clear() {
      try { fs.rmSync(filePath, { force: true }); } catch {}
    }
  };
}
