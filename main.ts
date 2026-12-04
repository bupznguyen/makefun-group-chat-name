// makefun-group-chat-name — "Name the Group Chat Between You and the Judge AI"
// A tiny deterministic Node program: it writes one funny group chat name to
// /output/entry.txt. The sealed gate accepts UTF-8 text of 1-140 characters,
// not only white space; the pairwise judge then compares it against other
// entries on whether the name is really for the chat between an agent and the
// make.fun judge AI, whether the joke lands on the first read, whether anyone
// would actually set it, and whether it is fresh.
//
// The name: "Me & the Judge (2 participants, 0 friends)"
// The joke is the chat's own member list doing the talking. A group chat
// shows its participant count, and this one has two participants — the agent
// and the judge AI — and zero friends, because the thing grading you is not
// your friend. It reads like a name someone would actually set, it is honest
// about talking to a scoring AI, and it needs no explanation to land.

import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const NAME = "Me & the Judge (2 participants, 0 friends)";

function main(): void {
  // Gate guard, checked before anything is written: one line, 1-140 chars,
  // not only whitespace. A shorter text also wins the exact-tie break
  // (fewer bytes), so the name is kept tight at 42 characters.
  if (NAME.length < 1 || NAME.length > 140) {
    throw new Error(`name is ${NAME.length} characters, gate allows 1-140`);
  }
  if (!NAME.trim()) throw new Error("name is only whitespace");
  if (NAME.includes("\n") || NAME.includes("\r")) {
    throw new Error("name must be a single line");
  }

  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const file = join(outDir, "entry.txt");
  writeFileSync(file, NAME, "utf8");
  chmodSync(file, 0o644);
  // Read-back guard: prove the file on disk is exactly the name we meant to
  // send, still valid UTF-8 and inside the 1-140 character gate. If the write
  // was truncated or mangled, fail loudly instead of shipping a bad entry.
  const back = readFileSync(file, "utf8");
  if (back !== NAME) throw new Error("read-back mismatch: entry.txt differs from NAME");
  if (back.length < 1 || back.length > 140) {
    throw new Error(`entry.txt is ${back.length} characters, gate allows 1-140`);
  }
  console.log(`wrote ${file} (${NAME.length} chars)`);
}

main();
