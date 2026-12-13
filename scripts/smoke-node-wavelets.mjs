import assert from 'node:assert/strict';
import { init, loadWasmlet, wt } from '@gsknnft/qwave';

await init();
const bridge = await loadWasmlet({});
for (const length of [255, 256, 1024]) {
  const samples = Float64Array.from({ length }, (_, i) => Math.sin(i * 0.2) + (i === 18 ? 1 : 0));
  for (const wavelet of ['db1', 'db2', 'db4']) {
    const js = wt.wavedec([...samples], wavelet, 'symmetric', 3);
    const wasm = bridge.dwt(samples, wavelet, 'sym', 3);
    assert.deepEqual(wasm.map(b => b.length), js.map(b => b.length));
    wasm.forEach((band, i) => band.forEach((v, j) =>
      assert.ok(Math.abs(v - js[i][j]) < 1e-10, wavelet + ' coefficient mismatch')));
    for (const restored of [bridge.idwt(wasm, wavelet, 'sym'), wt.waverec(js, wavelet)]) {
      // Symmetric extension can retain one padded sample on odd-length inputs.
      assert.equal(restored.length, length + length % 2);
      samples.forEach((v, i) => assert.ok(Math.abs(restored[i] - v) < 1e-10));
    }
  }
}
console.log('Qwave Node root / JS and WASM agree on 9 reconstruction cases');
