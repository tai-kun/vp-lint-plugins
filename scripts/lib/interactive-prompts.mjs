import { readFileSync } from "node:fs";
import { createInterface } from "node:readline/promises";

import { TEMPLATE_PACKAGES } from "./template-constants.mjs";
import { ValidationError } from "./validation-error.mjs";

/**
 * @param {string} query 質問文です。
 * @returns {Promise<string>} 回答です。
 * @callback Ask
 */
function createAsker() {
  if (process.stdin.isTTY) {
    const rl = createInterface({
      input: process.stdin,
      output: process.stdout,
    });

    return {
      ask: rl.question.bind(rl),
      close: () => {
        rl.close();
      },
    };
  }

  let lines = [];

  try {
    lines = readFileSync(0, "utf8").split(/\r?\n/u);
    if (lines.length > 0 && lines.at(-1) === "") {
      lines.pop();
    }
  } catch {
    lines = [];
  }

  let index = 0;

  return {
    ask: (query) => {
      process.stdout.write(query);
      if (index >= lines.length) {
        throw new ValidationError(
          `質問「${query.trim()}」に対する標準入力の回答が足りません。パイプやリダイレクトで行を追加してください。--help で必要な回答の順序を確認できます。`,
        );
      }

      return Promise.resolve(lines[index++]);
    },
    close: () => {},
  };
}

async function askText(ask, message, options) {
  const suffix = options?.defaultValue === undefined ? ": " : ` [${options.defaultValue}]: `;

  for (;;) {
    const answer = await ask(`${message}${suffix}`);
    const raw = answer.trim();
    const value = raw === "" ? (options?.defaultValue ?? "") : raw;

    if (value === "") {
      console.log("値を入力してください。");
      continue;
    }

    const error = options?.validate?.(value);

    if (error !== undefined) {
      console.log(error);
      continue;
    }

    return value;
  }
}

async function askYesNo(ask, message, defaultValue) {
  const suffix = defaultValue ? " (Y/n): " : " (y/N): ";

  for (;;) {
    const answer = await ask(`${message}${suffix}`);
    const raw = answer.trim().toLowerCase();

    if (raw === "") {
      return defaultValue;
    }

    if (["y", "yes", "はい"].includes(raw)) {
      return true;
    }

    if (["n", "no", "いいえ"].includes(raw)) {
      return false;
    }

    console.log("y か n で答えてください（はい・いいえ も可）。");
  }
}

async function askPackageKind(ask, packages = TEMPLATE_PACKAGES) {
  console.log("追加するパッケージのタイプを選択します（同じタイプを複数回選べます）。");
  for (const [index, pkg] of packages.entries()) {
    console.log(`  ${index + 1}: ${pkg.title}（${pkg.kind}） … ${pkg.description}`);
  }

  for (;;) {
    const answer = await ask("番号を入力してください: ");
    const raw = answer.trim();

    // Number() は 16 進数（0x1）や指数表記（1e0）も受理するため、先に十進数字のみを通します。
    if (!/^[0-9]+$/u.test(raw)) {
      console.log(`1 から ${packages.length} の番号を入力してください。`);
      continue;
    }

    const num = Number(raw);

    if (!Number.isInteger(num) || num < 1 || num > packages.length) {
      console.log(`1 から ${packages.length} の番号を入力してください。`);
      continue;
    }

    return packages[num - 1].kind;
  }
}

export { askText, askYesNo, createAsker, askPackageKind };
