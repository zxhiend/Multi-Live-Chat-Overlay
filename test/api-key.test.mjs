import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createApiKeyStore, normalizeApiKey } from '../src/api-key-store.js';
import { applyEulerSignConfig } from '../src/euler-key-config.js';
import '../src/i18n.js';

const fakeSafeStorage = {
  isEncryptionAvailable: () => true,
  encryptString: value => Buffer.from(`enc:${value}`),
  decryptString: buffer => buffer.toString().slice(4)
};

function tempFile() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'overlay-api-key-'));
  return { dir, file: path.join(dir, 'euler-key.json') };
}

test('normalizes and rejects invalid API keys', () => {
  assert.equal(normalizeApiKey('  abc-123  '), 'abc-123');
  assert.equal(normalizeApiKey('   '), '');
  assert.equal(normalizeApiKey(null), '');
  assert.throws(() => normalizeApiKey('abc\ndef'), error => error.code === 'INVALID_API_KEY');
  assert.throws(() => normalizeApiKey('x'.repeat(513)), error => error.code === 'INVALID_API_KEY');
});

test('API key store encrypts at rest, round-trips, and clears', () => {
  const { dir, file } = tempFile();
  try {
    const store = createApiKeyStore(file, fakeSafeStorage);
    assert.equal(store.load(), '');
    assert.deepEqual(store.save(' secret-key '), { persisted: true });
    const raw = fs.readFileSync(file, 'utf8');
    assert.equal(raw.includes('secret-key'), false);
    assert.equal(JSON.parse(raw).version, 1);
    assert.equal(store.load(), 'secret-key');
    assert.deepEqual(store.save('rotated-key'), { persisted: true });
    assert.equal(store.load(), 'rotated-key');
    assert.equal(fs.readFileSync(file, 'utf8').includes('rotated-key'), false);
    assert.throws(() => store.save('   '), error => error.code === 'INVALID_API_KEY');
    store.clear();
    assert.equal(store.load(), '');
    assert.equal(fs.existsSync(file), false);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('API key store never writes plaintext when secure storage is unavailable', () => {
  const { dir, file } = tempFile();
  try {
    const store = createApiKeyStore(file, fakeSafeStorage);
    store.save('old-secret');
    assert.equal(fs.existsSync(file), true);
    const unavailable = createApiKeyStore(file, { isEncryptionAvailable: () => false });
    assert.deepEqual(unavailable.save('secret-key'), { persisted: false });
    assert.equal(fs.existsSync(file), false);
    assert.equal(unavailable.load(), '');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('API key store ignores corrupt or undecryptable files', () => {
  const { dir, file } = tempFile();
  try {
    fs.writeFileSync(file, '{not json');
    assert.equal(createApiKeyStore(file, fakeSafeStorage).load(), '');
    fs.writeFileSync(file, JSON.stringify({ version: 1, encryptedKey: 'ZW5jOnNlY3JldA==' }));
    const brokenSafeStorage = { ...fakeSafeStorage, decryptString: () => { throw new Error('cannot decrypt'); } };
    assert.equal(createApiKeyStore(file, brokenSafeStorage).load(), '');
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test('sign config applies and fully clears the Euler key header', () => {
  const config = {
    basePath: 'https://api.eulerstream.com',
    apiKey: undefined,
    baseOptions: { headers: { 'User-Agent': 'test-agent' } },
    cachedInstance: { old: true }
  };
  applyEulerSignConfig(config, 'key-one');
  assert.equal(config.apiKey, 'key-one');
  assert.equal(config.baseOptions.headers['X-Api-Key'], 'key-one');
  assert.equal(config.baseOptions.headers['User-Agent'], 'test-agent');
  assert.equal(config.cachedInstance, undefined);
  applyEulerSignConfig(config, '');
  assert.equal(config.apiKey, undefined);
  assert.equal('X-Api-Key' in config.baseOptions.headers, false);
  assert.equal('x-api-key' in config.baseOptions.headers, false);
  assert.equal(config.baseOptions.headers['User-Agent'], 'test-agent');
});

test('all interface languages define the same message keys', () => {
  const { messages } = globalThis.OverlayI18n;
  const englishKeys = Object.keys(messages.en).sort();
  for (const language of ['id', 'ja']) {
    assert.deepEqual(Object.keys(messages[language]).sort(), englishKeys, language);
  }
});
