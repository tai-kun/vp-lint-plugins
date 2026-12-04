import { resolve } from "node:path";

/**
 * @typedef {object} TemplatePackage
 * @property {TemplateKind} kind パッケージの種類です。
 * @property {string} title 選択肢に表示する名前です。
 * @property {string} description 選択肢に表示する説明です。
 */
/**
 * @typedef {"server-client" | "server-client-react" | "client" | "client-react" | "server"} TemplateKind
 */
const ROOT = resolve(import.meta.dirname, "..", "..");

/**
 * @type {TemplatePackage[]}
 */
const TEMPLATE_PACKAGES = [
  {
    kind: "server-client",
    title: "両対応",
    description: "サーバーとクライアントの両方で動作するパッケージです。",
  },
  {
    kind: "server-client-react",
    title: "両対応（React）",
    description: "React を使い、サーバーとクライアントの両方で動作するパッケージです。",
  },
  {
    kind: "client",
    title: "クライアントのみ",
    description: "ブラウザーでのみ動作するパッケージです。",
  },
  {
    kind: "client-react",
    title: "クライアントのみ（React）",
    description: "React を使い、ブラウザーでのみ動作するパッケージです。",
  },
  {
    kind: "server",
    title: "サーバーのみ",
    description: "サーバーサイドでのみ動作するパッケージです。",
  },
];

const TEMPLATE_WEBSITE_DIR = "website";

const TEMPLATE_PACKAGE_DIRS = TEMPLATE_PACKAGES.map((pkg) => `packages/${pkg.kind}`);

const PACKAGE_KIND_CANDIDATES = TEMPLATE_PACKAGES.map((pkg) => pkg.kind).join("、");

function formatPnpmWorkspacePackages(dirs) {
  const single = `packages: [${dirs.map((dir) => JSON.stringify(dir)).join(", ")}]`;

  if (single.length <= 100) {
    return single;
  }

  return `packages:\n  [\n${dirs.map((dir) => `    ${JSON.stringify(dir)},`).join("\n")}\n  ]`;
}

function templateKindIndex(kind) {
  return TEMPLATE_PACKAGES.findIndex((pkg) => pkg.kind === kind);
}

/**
 * 種類を持つ要素を定義順に並べ替えます（同じ種類内は元の順序を保ちます）。
 * @template {{ kind: TemplateKind }} T
 * @param {T[]} items 並べ替える要素です。
 * @returns {T[]} 並べ替えた新しい配列です。
 */
function sortByTemplateOrder(items) {
  return items.toSorted((a, b) => templateKindIndex(a.kind) - templateKindIndex(b.kind));
}

export {
  ROOT,
  TEMPLATE_PACKAGES,
  sortByTemplateOrder,
  TEMPLATE_WEBSITE_DIR,
  TEMPLATE_PACKAGE_DIRS,
  PACKAGE_KIND_CANDIDATES,
  formatPnpmWorkspacePackages,
};
