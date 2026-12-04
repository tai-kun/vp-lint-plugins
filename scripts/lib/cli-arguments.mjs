import {
  TEMPLATE_PACKAGES,
  sortByTemplateOrder,
  PACKAGE_KIND_CANDIDATES,
} from "./template-constants.mjs";
import { ValidationError } from "./validation-error.mjs";

/**
 * @typedef {object} PackageSelection
 * @property {import("./template-constants.mjs").TemplateKind} kind 使用するテンプレートの種類です。
 * @property {string} [rename] 変更後のパッケージ名です。省略時は種類から既定名を作ります。
 */

function parseArgsOrShowHelp(argv, printHelp) {
  let args;

  try {
    args = parseArgs(argv);
  } catch (error) {
    if (argv.includes("--help")) {
      printHelp();

      return undefined;
    }

    throw error;
  }

  if (args.has("help")) {
    if (typeof args.get("help") === "string") {
      throw new ValidationError(
        "--help に値を付けないでください。指定あり・なしで切り替えます（例: --help=x は受け付けません）。",
      );
    }

    printHelp();

    return undefined;
  }

  return args;
}

function parseArgs(argv) {
  const args = new Map();
  const seen = new Set();

  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];

    if (token === "--") {
      throw new ValidationError(
        "`--` 単体では引数になりません。--help で使い方を確認してください。",
      );
    }

    if (!token.startsWith("--")) {
      if (token.startsWith("-")) {
        throw new ValidationError(
          `単一ダッシュは受け付けません: ${JSON.stringify(token)}。--key=value 形式で指定してください。--help で使い方を確認できます。`,
        );
      }

      throw new ValidationError(
        `位置引数は受け付けません: ${JSON.stringify(token)}。--key=value 形式で指定してください。--help で使い方を確認できます。`,
      );
    }

    const eq = token.indexOf("=");

    if (eq >= 0) {
      const key = token.slice(2, eq);

      if (key === "") {
        throw new ValidationError(
          `引数名が空です: ${JSON.stringify(token)}。--key=value 形式で指定してください。`,
        );
      }

      if (seen.has(key)) {
        throw new ValidationError(`--${key} が重複しています。同じ引数は1回だけ指定してください。`);
      }

      seen.add(key);
      args.set(key, token.slice(eq + 1));
      continue;
    }

    const key = token.slice(2);

    if (key === "") {
      throw new ValidationError(
        "`--` 単体では引数になりません。--help で使い方を確認してください。",
      );
    }

    if (seen.has(key)) {
      throw new ValidationError(`--${key} が重複しています。同じ引数は1回だけ指定してください。`);
    }

    seen.add(key);
    const next = argv[i + 1];

    if (next !== undefined && !next.startsWith("--") && !next.startsWith("-")) {
      args.set(key, next);
      i++;
    } else if (next !== undefined && next.startsWith("-") && !next.startsWith("--")) {
      throw new ValidationError(
        `単一ダッシュは受け付けません: ${JSON.stringify(next)}。--key=value 形式で指定してください。--help で使い方を確認できます。`,
      );
    } else {
      args.set(key, true);
    }
  }

  return args;
}

function parsePackagesArg(raw) {
  const selections = [];

  if (raw.trim() === "") {
    throw new ValidationError(
      `--packages が空です。${PACKAGE_KIND_CANDIDATES} から1つ以上をカンマ区切りで指定してください。（例: --packages=server-client,server）`,
    );
  }

  for (const part of raw.split(",")) {
    const item = part.trim();

    if (item === "") {
      throw new ValidationError(
        `--packages に空の要素があります（${JSON.stringify(raw)}）。カンマの前後に種類を1つずつ指定してください。（例: --packages=server-client,server）`,
      );
    }

    const eq = item.indexOf("=");
    const key = (eq < 0 ? item : item.slice(0, eq)).trim();
    const found = TEMPLATE_PACKAGES.find((pkg) => pkg.kind === key);

    if (found === undefined) {
      throw new ValidationError(
        `--packages に不明な種類があります: ${key === "" ? "(空)" : key}。候補は ${PACKAGE_KIND_CANDIDATES} です。`,
      );
    }

    const selection = { kind: found.kind };

    if (eq >= 0) {
      const rename = item.slice(eq + 1).trim();

      if (rename === "") {
        throw new ValidationError(
          `パッケージ（${found.kind}）の変更後名が空です。kind=名前 形式で名前を指定してください。（例: ${found.kind}=@acme/api）`,
        );
      }

      selection.rename = rename;
    }

    selections.push(selection);
  }

  return sortByTemplateOrder(selections);
}

export { parseArgs, parsePackagesArg, parseArgsOrShowHelp };
