import { writeFileSync } from "node:fs";

import { readTextOrThrow } from "./read-text-or-throw.mjs";
import { ValidationError } from "./validation-error.mjs";

function assertReplacementCount(item) {
  if (item.from === "") {
    throw new ValidationError(`${item.path}: 置換元が空です。テンプレート構成を確認してください。`);
  }

  const content = readTextOrThrow(item.path, ValidationError);
  const count = content.split(item.from).length - 1;

  if (count !== item.expected) {
    throw new ValidationError(
      `${item.path}: ${JSON.stringify(item.from)} が ${count} 箇所見つかりました（期待値: ${item.expected}）。テンプレート構成が変わっている可能性があります。`,
    );
  }
}

function replaceOrThrow(path, from, to, expected = 1) {
  if (from === "") {
    throw new Error(`${path}: 置換元が空のため置換できません。`);
  }

  const content = readTextOrThrow(path);
  const count = content.split(from).length - 1;

  if (count !== expected) {
    throw new Error(
      `${path}: ${JSON.stringify(from)} が ${count} 箇所見つかりました（期待値: ${expected}）。`,
    );
  }

  writeFileSync(path, content.split(from).join(to));
}

export { replaceOrThrow, assertReplacementCount };
