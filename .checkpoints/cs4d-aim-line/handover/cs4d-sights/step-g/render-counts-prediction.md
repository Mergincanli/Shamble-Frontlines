# Step g: the render counts, predicted before they are measured (the advisor agent's condition 8)

Written 2026-12-07 at about 00:39 UTC, before any run of `skeleton.spec.ts` on step g's build (the spec's first
run printed its report at 00:39:31 UTC).

**Measured after (00:39 to 00:41 UTC, the container's Chromium, the built development page of step g):** the spec
read 12 draw calls, 147 triangles, 162 lines, 12 geometries, 3 textures, 6 programs on both of its pages: the
prediction, number for number. A second script at the spawn: while he aims 13, 147, 164, 13, 3, 8; after he lets go
12, 147, 162, 13, 3, 8 (the geometry and the two programs stay). The frame of the line's first draw was 50.1, 83.4
and 66.7 ms long in three runs, beside a median of 66.6 ms and a longest of 83.4 to 100.1 ms before it: no longer
frame at the first aim on this software renderer. A real graphics card was not measured.

The baseline today (`packages/e2e/tests/skeleton/render-counts.json`, `test-scene`, WebGL 2 fallback):
13 draw calls, 147 triangles, 163 lines, 13 geometries, 3 textures, 6 programs. It holds the development tools' aim
line (1 draw call, 1 line, 1 geometry), which was drawn in every frame.

Step g takes that line out and draws the sights' line only while he aims. The spec reads the page at the spawn, not
aiming. So the prediction:

| count | before | after g, not aiming | why |
|---|---|---|---|
| draw calls | 13 | 12 | the line object draws nothing with a count of 0 |
| triangles | 147 | 147 | no mesh changes |
| lines | 163 | 162 | the one segment is gone |
| geometries | 13 | 12 | a geometry counts once it is drawn |
| textures | 3 | 3 | none |
| programs | 6 | 6 | the tools' line shared the grid's two stages; the new line's material is not built until it is first drawn |

`empty` does not move: 3, 3, 62, 3, 3, 6.

Any other number goes back to the advisor agent before the commit.

Seen while aiming at the thin wall (the render script, not the spec; for the record, no baseline holds it):
20 draw calls, 211 triangles, 169 lines, 20 geometries, 3 textures, 8 programs, from another place in the map.
The 8 says the line's own material adds two stages once it is drawn.
