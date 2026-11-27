import { mkdir, readFile, writeFile, rename } from 'node:fs/promises';
import { join } from 'node:path';

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const isPhotoId = id => typeof id === 'string' && UUID.test(id);

// Fotos das capturas. O navegador já recodifica a imagem (sem EXIF/coordenadas) antes do envio.
export function createPhotoStore(directory) {
  const memory = new Map();
  return {
    async save(id, { bytes, mediaType }) {
      if (!isPhotoId(id)) throw new Error('Identificador de foto inválido.');
      if (!directory) { memory.set(id, { bytes, mediaType }); return; }
      await mkdir(directory, { recursive: true });
      const path = join(directory, `${id}.bin`);
      await writeFile(`${path}.tmp`, Buffer.concat([Buffer.from(`${mediaType}\n`), bytes]), { mode: 0o600 });
      await rename(`${path}.tmp`, path);
    },
    async read(id) {
      if (!isPhotoId(id)) return null;
      if (!directory) return memory.get(id) ?? null;
      try {
        const data = await readFile(join(directory, `${id}.bin`));
        const split = data.indexOf(10);
        return { mediaType: data.subarray(0, split).toString(), bytes: data.subarray(split + 1) };
      } catch { return null; }
    },
  };
}
