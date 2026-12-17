export const COMPRESSED_SAVE_CODEC = 'redmic-gzip-v1';

export interface CompressedSaveMeta {
  careerMode?: string;
  artistName?: string;
  date?: { year?: number; week?: number; day?: number };
}

export interface CompressedSaveEnvelope {
  __redmicCodec: typeof COMPRESSED_SAVE_CODEC;
  data: Uint8Array;
  meta?: CompressedSaveMeta;
}

export const isCompressedSaveEnvelope = (val: any): val is CompressedSaveEnvelope => {
  return (
    val !== null &&
    typeof val === 'object' &&
    val.__redmicCodec === COMPRESSED_SAVE_CODEC &&
    val.data !== undefined
  );
};

export const supportsGzipStreams = (): boolean => {
  return (
    typeof CompressionStream !== 'undefined' &&
    typeof DecompressionStream !== 'undefined'
  );
};

const readStreamToUint8Array = async (
  stream: ReadableStream<Uint8Array>
): Promise<Uint8Array> => {
  const reader = stream.getReader();
  const chunks: Uint8Array[] = [];
  let totalLen = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (value && value.byteLength > 0) {
      chunks.push(value);
      totalLen += value.byteLength;
    }
  }

  const merged = new Uint8Array(totalLen);
  let offset = 0;
  for (const chunk of chunks) {
    merged.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return merged;
};

export const gzipBytes = async (inputBytes: Uint8Array): Promise<Uint8Array> => {
  const copy = new Uint8Array(inputBytes.byteLength);
  copy.set(inputBytes);
  const blob = new Blob([copy.buffer]);
  const compressedStream = blob
    .stream()
    .pipeThrough(new CompressionStream('gzip'));
  return readStreamToUint8Array(compressedStream);
};

export const gunzipBytes = async (compressed: Uint8Array): Promise<Uint8Array> => {
  const copy = new Uint8Array(compressed.byteLength);
  copy.set(compressed);
  const blob = new Blob([copy.buffer]);
  const decompressedStream = blob
    .stream()
    .pipeThrough(new DecompressionStream('gzip'));
  return readStreamToUint8Array(decompressedStream);
};

const extractSaveMeta = (state: any): CompressedSaveMeta => {
  const artistName =
    state?.careerMode === 'group'
      ? state?.group?.name
      : state?.soloArtist?.name || state?.group?.name;
  return {
    careerMode: state?.careerMode,
    artistName,
    date: state?.date
      ? {
          year: state.date.year,
          week: state.date.week,
          day: state.date.day,
        }
      : undefined,
  };
};

export const compressSavePayload = async (state: any): Promise<any> => {
  if (!state || isCompressedSaveEnvelope(state) || !supportsGzipStreams()) {
    return state;
  }
  try {
    const jsonStr = JSON.stringify(state);
    const encoded = new TextEncoder().encode(jsonStr);
    const compressed = await gzipBytes(encoded);
    const envelope: CompressedSaveEnvelope = {
      __redmicCodec: COMPRESSED_SAVE_CODEC,
      data: compressed,
      meta: extractSaveMeta(state),
    };
    return envelope;
  } catch (err) {
    console.warn('Gzip compression skipped, saving uncompressed payload:', err);
    return state;
  }
};

const toUint8Array = (raw: any): Uint8Array | null => {
  if (raw instanceof Uint8Array) return raw;
  if (raw instanceof ArrayBuffer) return new Uint8Array(raw);
  if (ArrayBuffer.isView(raw)) {
    return new Uint8Array(raw.buffer, raw.byteOffset, raw.byteLength);
  }
  if (Array.isArray(raw)) return new Uint8Array(raw);
  return null;
};

export const decompressSavedPayload = async (raw: any): Promise<any> => {
  if (!isCompressedSaveEnvelope(raw)) {
    return raw;
  }
  const bytes = toUint8Array(raw.data);
  if (!bytes) {
    throw new Error('Corrupted compressed save payload.');
  }
  const decompressedBytes = await gunzipBytes(bytes);
  const jsonStr = new TextDecoder().decode(decompressedBytes);
  return JSON.parse(jsonStr);
};

export const compressJsonToGzipBlob = async (
  obj: unknown
): Promise<{ blob: Blob; isGzipped: boolean; byteLength: number }> => {
  const jsonStr = JSON.stringify(obj);
  if (supportsGzipStreams()) {
    try {
      const encoded = new TextEncoder().encode(jsonStr);
      const gz = await gzipBytes(encoded);
      const copy = new Uint8Array(gz.byteLength);
      copy.set(gz);
      return {
        blob: new Blob([copy.buffer], { type: 'application/gzip' }),
        isGzipped: true,
        byteLength: gz.byteLength,
      };
    } catch (err) {
      console.warn('Export gzip failed, falling back to compact JSON:', err);
    }
  }
  const fallbackBlob = new Blob([jsonStr], { type: 'application/json' });
  return {
    blob: fallbackBlob,
    isGzipped: false,
    byteLength: fallbackBlob.size,
  };
};

export const readUploadedSaveFile = async (file: File): Promise<any> => {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  // Detect gzip magic header (0x1F 0x8B)
  const isGzip = bytes.length >= 2 && bytes[0] === 0x1f && bytes[1] === 0x8b;

  let parsed: any;
  if (isGzip) {
    if (!supportsGzipStreams()) {
      throw new Error('This browser cannot decompress gzipped save files.');
    }
    const decompressed = await gunzipBytes(bytes);
    const jsonStr = new TextDecoder().decode(decompressed);
    parsed = JSON.parse(jsonStr);
  } else {
    const text = new TextDecoder().decode(bytes);
    parsed = JSON.parse(text);
  }

  return decompressSavedPayload(parsed);
};
