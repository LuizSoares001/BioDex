import { existsSync, readFileSync, writeFileSync, mkdirSync, renameSync } from 'node:fs';
import { dirname } from 'node:path';

export function createLocalStore(path) {
  return {
    load() {
      if (!existsSync(path)) return [];
      const data = JSON.parse(readFileSync(path, 'utf8'));
      if (data.version !== 1 || !Array.isArray(data.sessions)) throw new Error('Arquivo de progresso incompatível. Preserve o arquivo antes de investigar.');
      return data.sessions;
    },
    save(sessions) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(`${path}.tmp`, JSON.stringify({ version: 1, sessions }), { mode: 0o600 });
      renameSync(`${path}.tmp`, path);
    },
  };
}
