import { parsePackagesArg } from "./cli-arguments.mjs";
import { validatePackageName } from "./input-validators.mjs";
import { ValidationError } from "./validation-error.mjs";

/**
 * @typedef {object} CliOptionsSchema
 * @property {string[]} stringOptions 値が必要な文字列オプション名です。
 * @property {string[]} booleanFlags 値を付けない真偽値フラグ名です。
 */

function validateCliOptions(args, { booleanFlags, stringOptions }) {
  const knownArgs = [...stringOptions, ...booleanFlags];

  for (const key of args.keys()) {
    if (!knownArgs.includes(key)) {
      throw new ValidationError(
        `不明な引数です: --${key}。利用可能な引数は ${knownArgs
          .map((name) => `--${name}`)
          .join("、")} です。--help で使い方を確認してください。`,
      );
    }
  }

  for (const key of stringOptions) {
    if (args.get(key) === true) {
      throw new ValidationError(
        `--${key} には値が必要です。--${key}=<値> の形式で指定してください。値なしでは対話に切り替えません。`,
      );
    }
  }

  for (const key of booleanFlags) {
    if (typeof args.get(key) === "string") {
      throw new ValidationError(
        `--${key} に値を付けないでください。指定あり・なしで切り替えます（例: --${key}=false は受け付けません）。`,
      );
    }
  }
}

function validatePackagesOption(args) {
  const packagesRaw = args.get("packages");

  if (typeof packagesRaw !== "string") {
    return;
  }

  for (const { kind, rename } of parsePackagesArg(packagesRaw)) {
    if (rename === undefined) {
      continue;
    }

    const renameError = validatePackageName(rename);

    if (renameError !== undefined) {
      throw new ValidationError(
        `パッケージ（${kind}）の変更後名が不正です（${rename}）。${renameError}`,
      );
    }
  }
}

export { validateCliOptions, validatePackagesOption };
