import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

import { ROOT, formatPnpmWorkspacePackages } from "./template-constants.mjs";
import { ValidationError } from "./validation-error.mjs";

const PACKAGES_PATTERN = /^packages:[ \t\r\n]*\[[\s\S]*?\]/mu;

const BOM = "\uFEFF";

function defaultPnpmWorkspacePath() {
  return join(ROOT, "pnpm-workspace.yaml");
}

function readPnpmWorkspace(path = defaultPnpmWorkspacePath()) {
  const raw = readFileSync(path, "utf8");
  const hasBom = raw.startsWith(BOM);

  return {
    bom: hasBom ? BOM : "",
    body: hasBom ? raw.slice(1) : raw,
    path,
  };
}

/**
 * `pnpm-workspace.yaml` の packages フロー配列を指定のディレクトリー群に置き換えます。
 * BOM と改行形式はそのまま維持します。
 * @param {string[]} dirs 新しい packages の一覧です。
 * @param {string} [path] 書き換えるファイルのパスです。
 */
function writePnpmWorkspacePackages(dirs, path = defaultPnpmWorkspacePath()) {
  const workspace = readPnpmWorkspace(path);

  if (!PACKAGES_PATTERN.test(workspace.body)) {
    throw new ValidationError(
      `${workspace.path}: packages の一覧が見つかりません（期待値: "packages:" に続くフロー配列）。`,
    );
  }

  const packages = formatPnpmWorkspacePackages(dirs);
  writeFileSync(
    workspace.path,
    workspace.bom + workspace.body.replace(PACKAGES_PATTERN, () => packages),
  );
}

export { readPnpmWorkspace, writePnpmWorkspacePackages };
