const luminance = hex => {
  const rgb = hex.match(/../g).map(value => parseInt(value, 16) / 255)
    .map(value => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
  return rgb[0] * 0.2126 + rgb[1] * 0.7152 + rgb[2] * 0.0722;
};
for (const [foreground, background] of [['A31926', 'FFFFFF'], ['FFFFFF', 'A31926'], ['000000', 'CF8B7F'], ['FFFFFF', 'CF8B7F'], ['A31926', 'CF8B7F']]) {
  const a = luminance(foreground), b = luminance(background);
  const ratio = (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
  console.log(`#${foreground} on #${background}: ${ratio.toFixed(2)}:1 — ${ratio >= 4.5 ? 'AA body PASS' : 'AA body FAIL'}`);
}
