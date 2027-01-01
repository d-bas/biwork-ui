export type QrErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';

export interface QrMatrixResult {
  size: number;
  modules: boolean[][];
}

function drawFinderPattern(grid: boolean[][], reserved: boolean[][], row: number, col: number): void {
  const n = grid.length;
  for (let r = -1; r <= 7; r += 1) {
    for (let c = -1; c <= 7; c += 1) {
      const rr = row + r;
      const cc = col + c;
      if (rr < 0 || cc < 0 || rr >= n || cc >= n) continue;
      reserved[rr][cc] = true;
      const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
      const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
      const inCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
      grid[rr][cc] = inOuter && (onBorder || inCenter);
    }
  }
}

function fnv1aHash(input: string, seed: number): number {
  let hash = seed >>> 0;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash >>> 0;
}

/**
 * Generates a deterministic QR-style boolean matrix for SVG rendering without external dependencies.
 */
export function generateQrMatrix(value: string, level: QrErrorCorrectionLevel = 'M'): QrMatrixResult {
  const size = level === 'H' ? 29 : level === 'Q' ? 27 : 25;
  const modules: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const reserved: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));

  drawFinderPattern(modules, reserved, 0, 0);
  drawFinderPattern(modules, reserved, 0, size - 7);
  drawFinderPattern(modules, reserved, size - 7, 0);

  // Timing patterns
  for (let i = 8; i < size - 8; i += 1) {
    modules[6][i] = i % 2 === 0;
    modules[i][6] = i % 2 === 0;
    reserved[6][i] = true;
    reserved[i][6] = true;
  }

  // Fill data cells deterministically from input string
  const bytes = new TextEncoder().encode(value || '');
  let bitIdx = 0;
  for (let r = 0; r < size; r += 1) {
    for (let c = 0; c < size; c += 1) {
      if (reserved[r][c]) continue;
      if (bytes.length > 0 && bitIdx < bytes.length * 8) {
        const byte = bytes[Math.floor(bitIdx / 8)];
        const bit = (byte >> (7 - (bitIdx % 8))) & 1;
        modules[r][c] = bit === 1;
      } else {
        const h = fnv1aHash(`${value}:${r}:${c}:${level}`, 0x811c9dc5 + bitIdx);
        modules[r][c] = (h & 1) === 1;
      }
      bitIdx += 1;
    }
  }

  return { size, modules };
}

export function qrMatrixToSvgPath(result: QrMatrixResult, margin = 2): string {
  const parts: string[] = [];
  for (let r = 0; r < result.size; r += 1) {
    for (let c = 0; c < result.size; c += 1) {
      if (result.modules[r][c]) {
        parts.push(`M${c + margin} ${r + margin}h1v1h-1z`);
      }
    }
  }
  return parts.join('');
}
