import { demo } from './demo.ts';
import { defaults, type Draft } from '../src/domain/project.ts';

function sample(parts: number[][], stock: number[][] = []): Draft {
  const rows = (pairs: number[][], prefix: string) =>
    pairs.map(([l, n], i) => ({
      length: String(l),
      quantity: String(n),
      id: prefix + (i + 1),
      label: '',
    }));
  return { ...defaults(), parts: rows(parts, 'p'), stock: rows(stock, 's') };
}

// Synthetic, fixed M02 inputs. All five have the same material and cut convention.
export const samples: Record<string, Draft> = {
  demo: demo(),
  stock: sample(
    [[1500, 1]],
    [
      [1600, 1],
      [2000, 1],
    ],
  ),
  pairing: sample([
    [3597, 1],
    [2997, 1],
    [1797, 1],
    [1197, 3],
  ]),
  mixed: sample(
    Array.from({ length: 60 }, (_, i) => [200 + ((i * 137) % 3200), 20]),
    [
      [2500, 20],
      [4100, 15],
    ],
  ),
  maximum: sample(Array.from({ length: 500 }, (_, i) => [3000 + i, 20])),
};
