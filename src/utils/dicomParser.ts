/**
 * Lightweight browser-side DICOM Part-10 pixel decoder.
 * Extracts only pixel dimensions, windowing, and raw image buffer in-memory.
 * Never persists or transmits DICOM patient-identifying headers.
 */

export interface DecodedDicom {
  dataUrl: string;
  width: number;
  height: number;
  modalityHint?: string;
}

function readUInt16LE(view: DataView, offset: number): number {
  return view.getUint16(offset, true);
}

function readUInt32LE(view: DataView, offset: number): number {
  return view.getUint32(offset, true);
}

export function isDicomBuffer(buffer: ArrayBuffer): boolean {
  if (buffer.byteLength < 132) return false;
  const bytes = new Uint8Array(buffer, 128, 4);
  return bytes[0] === 0x44 && bytes[1] === 0x49 && bytes[2] === 0x43 && bytes[3] === 0x4d; // "DICM"
}

export function parseDicomToDataUrl(buffer: ArrayBuffer): DecodedDicom {
  if (!isDicomBuffer(buffer)) {
    throw new Error('Invalid DICOM Part-10 file (missing DICM header).');
  }

  const view = new DataView(buffer);
  const bytes = new Uint8Array(buffer);
  let offset = 132;

  let rows = 0;
  let cols = 0;
  let bitsAllocated = 8;
  let samplesPerPixel = 1;
  let photometric = 'MONOCHROME2';
  let windowCenter: number | null = null;
  let windowWidth: number | null = null;
  let modalityHint: string | undefined;
  let pixelDataOffset = -1;
  let pixelDataLength = 0;

  const EXPLICIT_LONG_VRS = new Set(['OB', 'OD', 'OF', 'OL', 'OW', 'SQ', 'UC', 'UN', 'UR', 'UT']);
  const decoder = new TextDecoder('ascii');

  while (offset + 8 <= buffer.byteLength) {
    const group = readUInt16LE(view, offset);
    const element = readUInt16LE(view, offset + 2);
    offset += 4;

    // Handle sequence / item delimiters cleanly
    if (group === 0xfffe) {
      const length = readUInt32LE(view, offset);
      offset += 4;
      if (length !== 0xffffffff) offset += length;
      continue;
    }

    const vrBytes = bytes.slice(offset, offset + 2);
    const vr = decoder.decode(vrBytes);
    const looksLikeVR = /^[A-Z]{2}$/.test(vr);

    let length = 0;
    if (looksLikeVR) {
      offset += 2;
      if (EXPLICIT_LONG_VRS.has(vr)) {
        offset += 2; // reserved 2 bytes
        if (offset + 4 > buffer.byteLength) break;
        length = readUInt32LE(view, offset);
        offset += 4;
      } else {
        if (offset + 2 > buffer.byteLength) break;
        length = readUInt16LE(view, offset);
        offset += 2;
      }
    } else {
      // Implicit VR fallback
      length = readUInt32LE(view, offset);
      offset += 4;
    }

    if (length === 0xffffffff) {
      // Undefined length (e.g. encapsulated pixel data not supported without codec)
      if (group === 0x7fe0 && element === 0x0010) {
        throw new Error('Compressed/encapsulated DICOM transfer syntax is not supported in browser preview. Please export as uncompressed DICOM, PNG, or JPG.');
      }
      continue;
    }

    if (offset + length > buffer.byteLength) break;

    if (group === 0x0008 && element === 0x0060) {
      modalityHint = decoder.decode(bytes.slice(offset, offset + length)).trim();
    } else if (group === 0x0028 && element === 0x0002) {
      samplesPerPixel = readUInt16LE(view, offset);
    } else if (group === 0x0028 && element === 0x0004) {
      photometric = decoder.decode(bytes.slice(offset, offset + length)).trim().toUpperCase();
    } else if (group === 0x0028 && element === 0x0010) {
      rows = readUInt16LE(view, offset);
    } else if (group === 0x0028 && element === 0x0011) {
      cols = readUInt16LE(view, offset);
    } else if (group === 0x0028 && element === 0x0100) {
      bitsAllocated = readUInt16LE(view, offset);
    } else if (group === 0x0028 && element === 0x1050) {
      const val = parseFloat(decoder.decode(bytes.slice(offset, offset + length)).split('\\')[0]);
      if (!Number.isNaN(val)) windowCenter = val;
    } else if (group === 0x0028 && element === 0x1051) {
      const val = parseFloat(decoder.decode(bytes.slice(offset, offset + length)).split('\\')[0]);
      if (!Number.isNaN(val)) windowWidth = val;
    } else if (group === 0x7fe0 && element === 0x0010) {
      pixelDataOffset = offset;
      pixelDataLength = length;
      break;
    }

    offset += length;
  }

  if (pixelDataOffset < 0 || rows <= 0 || cols <= 0) {
    throw new Error('Could not locate uncompressed pixel matrix in DICOM file.');
  }

  const totalPixels = rows * cols;
  const canvas = document.createElement('canvas');
  canvas.width = cols;
  canvas.height = rows;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable.');

  const imgData = ctx.createImageData(cols, rows);
  const out = imgData.data;

  if (samplesPerPixel === 3 && pixelDataLength >= totalPixels * 3) {
    for (let i = 0; i < totalPixels; i++) {
      out[i * 4] = bytes[pixelDataOffset + i * 3];
      out[i * 4 + 1] = bytes[pixelDataOffset + i * 3 + 1];
      out[i * 4 + 2] = bytes[pixelDataOffset + i * 3 + 2];
      out[i * 4 + 3] = 255;
    }
  } else if (bitsAllocated === 16 && pixelDataLength >= totalPixels * 2) {
    let minV = Infinity;
    let maxV = -Infinity;
    const raw = new Float32Array(totalPixels);
    for (let i = 0; i < totalPixels; i++) {
      const v = view.getUint16(pixelDataOffset + i * 2, true);
      raw[i] = v;
      if (v < minV) minV = v;
      if (v > maxV) maxV = v;
    }
    const low = windowCenter !== null && windowWidth !== null ? windowCenter - windowWidth / 2 : minV;
    const high = windowCenter !== null && windowWidth !== null ? windowCenter + windowWidth / 2 : maxV;
    const span = Math.max(1, high - low);
    const invert = photometric === 'MONOCHROME1';

    for (let i = 0; i < totalPixels; i++) {
      let norm = Math.max(0, Math.min(1, (raw[i] - low) / span));
      if (invert) norm = 1 - norm;
      const g = Math.round(norm * 255);
      out[i * 4] = g;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = g;
      out[i * 4 + 3] = 255;
    }
  } else if (pixelDataLength >= totalPixels) {
    const invert = photometric === 'MONOCHROME1';
    for (let i = 0; i < totalPixels; i++) {
      let g = bytes[pixelDataOffset + i];
      if (invert) g = 255 - g;
      out[i * 4] = g;
      out[i * 4 + 1] = g;
      out[i * 4 + 2] = g;
      out[i * 4 + 3] = 255;
    }
  } else {
    throw new Error('DICOM pixel buffer length mismatch.');
  }

  ctx.putImageData(imgData, 0, 0);
  return {
    dataUrl: canvas.toDataURL('image/png'),
    width: cols,
    height: rows,
    modalityHint,
  };
}
