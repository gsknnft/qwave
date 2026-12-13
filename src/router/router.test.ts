import { describe, expect, it } from "vitest";
import { getFieldMatrix, scanWaveletRouting } from "../index";

// Ported from @gsknnft/fft-ts 1.2.0's smoke tests when Router moved here.
describe("Router (moved from fft-ts)", () => {
  it("routes each signal with its own FFT sample length", () => {
    const routed = scanWaveletRouting([
      { id: "a", phase: 0, data: [1, 2, 3, 4] },
      { id: "b", phase: Math.PI / 2, data: [4, 3, 2, 1] },
    ]);

    expect(routed.results).toHaveLength(2);
    expect(routed.results.every((entry) => Number.isFinite(entry.energy))).toBe(true);
    expect(routed.results.every((entry) => Number.isFinite(entry.coherence))).toBe(true);
    expect(routed.eigen.realEigenvalues).toHaveLength(2);
  });

  it("pads signal data only when the FFTProcessor requires it", () => {
    const routed = scanWaveletRouting([
      { id: "a", phase: 0, data: [1, 2, 3] },
      { id: "b", phase: Math.PI / 2, data: [3, 2, 1] },
    ]);

    expect(routed.results).toHaveLength(2);
    expect(routed.results.every((entry) => Number.isFinite(entry.energy))).toBe(true);
    expect(routed.results.every((entry) => Number.isFinite(entry.coherence))).toBe(true);
  });

  it("builds a symmetric unit-diagonal phase field", () => {
    const m = getFieldMatrix([{ phase: 0 }, { phase: 1 }, { phase: 2.5 }]);
    for (let i = 0; i < 3; i++) {
      expect(m[i][i]).toBeCloseTo(1);
      for (let j = 0; j < 3; j++) expect(m[i][j]).toBeCloseTo(m[j][i]);
    }
  });

});
