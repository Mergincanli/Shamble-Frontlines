// Counts the candidates for AD-M1's status line (at most 160 characters, as his paragraph C asks). Writes nothing.
const candidates = [
  "- **Aim line, AD-M1 (Medium):** the stand-in line has no lightness contrast on light tops: its end on a light roof is hard to find (red on grey tops too); Look's.",
  "- **Aim line, AD-M1 (Medium):** the stand-in line has no lightness contrast on light tops: its end on house b's roof is hard to find; the red too; Look's.",
  "- **Aim line, AD-M1 (Medium):** the stand-in line has no lightness contrast on light tops: its end on a roof is hard to find (the red on grey tops too); Look's.",
];
for (const line of candidates) console.log(`${line.length} ${line}`);
