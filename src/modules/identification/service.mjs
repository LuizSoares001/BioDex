const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);

export class IdentificationError extends Error {
  constructor(code, message, status) {
    super(message);
    this.code = code;
    this.status = status;
  }
}

// O provedor será injetado após a prova real de acesso à integração.
export async function identifyImage({ bytes, mediaType }, provider) {
  if (!IMAGE_TYPES.has(mediaType)) {
    throw new IdentificationError('UNSUPPORTED_IMAGE', 'Envie uma imagem JPEG, PNG ou WebP.', 415);
  }
  if (!bytes?.length) {
    throw new IdentificationError('EMPTY_IMAGE', 'A imagem está vazia.', 400);
  }
  if (bytes.length > MAX_IMAGE_BYTES) {
    throw new IdentificationError('IMAGE_TOO_LARGE', 'O limite da imagem é 10 MiB.', 413);
  }
  const jpeg = bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  const png = bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]));
  const webp = bytes.subarray(0, 4).toString() === 'RIFF' && bytes.subarray(8, 12).toString() === 'WEBP';
  if (!({ 'image/jpeg': jpeg, 'image/png': png, 'image/webp': webp })[mediaType]) {
    throw new IdentificationError('INVALID_IMAGE', 'O conteúdo não corresponde ao formato informado.', 400);
  }
  if (!provider) {
    throw new IdentificationError('PROVIDER_NOT_CONFIGURED', 'A integração de identificação ainda não foi configurada e validada.', 503);
  }
  return provider.identify({ bytes, mediaType });
}

export { MAX_IMAGE_BYTES };
