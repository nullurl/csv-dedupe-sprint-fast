// Writes the entry program: a lean Node CSV deduper (main.mjs text).
// Contract it implements: read /input/<id>.in, write /output/<id>.out,
// header once unchanged, exact duplicate data rows dropped keeping the
// first occurrence in original order, rows compared as whole lines,
// one trailing empty line ignored, every output line ends in a newline.
import { mkdirSync, writeFileSync } from "node:fs";

const program = `import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';

// The one .in file in /input; its id names the .out file.
const name = readdirSync('/input').find(f => f.endsWith('.in'));
const id = name.slice(0, -3);
// latin1 maps bytes 1:1: nothing is re-encoded or rewritten. Rows
// compare as whole lines, so quoted commas need no field parsing.
const lines = readFileSync('/input/' + name, 'latin1').split('\\n');
if (lines.at(-1) === '') lines.pop(); // ignore one trailing empty line
const seen = new Set(), out = [];
// One pass, one hash lookup per row: add() grows the set only for a
// new row. Header first, so seeded and printed once; exact copies of
// any row drop out, first occurrences keep order. One join, one write.
for (const line of lines)
  if (seen.size < seen.add(line).size) out.push(line);
mkdirSync('/output', { recursive: true });
writeFileSync('/output/' + id + '.out',
  out.length ? out.join('\\n') + '\\n' : '', 'latin1');
`;

// Gate guard: the entry text must be 1..1000 characters, not blank.
if (program.trim().length === 0 || program.length > 1000)
  throw new Error(`entry program is ${program.length} chars, outside 1..1000`);

mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", program, "utf8");
