# rust-reviewer scratch: f32 facts behind the "stops short" rule. Run: python3 -I grid_check.py
import numpy as np
f32 = np.float32
# 1. Whole-cm: narrow(doc k/100) == f32::from(k) / 100.0 for every k in the aim's range?
k = np.arange(-32767, 65536, dtype=np.int64)
narrowed = (k.astype(np.float64) / 100.0).astype(np.float32)          # doc f64 (correctly rounded) -> f32
divided = k.astype(np.float32) / f32(100.0)                            # f32 division
print("whole-cm k checked:", k.size, "mismatches:", int(np.sum(narrowed.view(np.uint32) != divided.view(np.uint32))))
# 2. mm-grid faces vs whole-cm aims: |P - c| in f32, held (<= 5 mm true) vs not held (>= 6 mm true)
m = np.arange(-327670, 655351, dtype=np.int64)                        # every mm corner the loader can take (x,z >= -327.67, y <= 655.35)
c = (m.astype(np.float64) / 1000.0).astype(np.float32)
held_max = f32(0); free_min = f32(1)
base = np.floor_divide(m, 10)
for off in range(-1, 3):
    a = base + off
    true_mm = np.abs(10 * a - m)
    p = a.astype(np.float32) / f32(100.0)
    d = np.abs(p - c)                                                  # f32 subtraction and abs
    h = d[true_mm <= 5]; n = d[true_mm >= 6]
    if h.size: held_max = max(held_max, h.max())
    if n.size: free_min = min(free_min, n.min())
print("mm corners checked:", m.size)
print("held (true <= 5 mm) max |P-c| f32: %.9g (bits %08x)" % (held_max, np.array(held_max, dtype=np.float32).view(np.uint32)))
print("not held (true >= 6 mm) min |P-c| f32: %.9g" % free_min)
print("f32(0.005) = %.12g, f32(0.0055) = %.12g" % (f32(0.005), f32(0.0055)))
print("excess of held max over f32(0.005): %.3g m" % (held_max - f32(0.005)))
