// Both paper formats use the same rows. Keep operators and digits in the
// width estimate even when a whole option is a single inline equation.
export function paperOptionColumns(options) {
  const lengths = options.map(html => html.replace(/<[^>]+>/g, "")
    .replace(/\$[^$]+\$/g, math => math.replace(/[\s{}^_$]/g, ""))
    .trim().length);
  const longest = Math.max(...lengths);
  if (longest > 32) return 1;
  if (longest > 12 || options.some(html => /<img|<table/i.test(html))) return 2;
  return 4;
}
