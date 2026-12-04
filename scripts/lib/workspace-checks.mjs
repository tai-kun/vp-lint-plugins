import { existsSync } from "node:fs";
import { sep, join, resolve } from "node:path";

import { readJsonFile } from "./file-io.mjs";
import { ROOT, TEMPLATE_PACKAGE_DIRS } from "./template-constants.mjs";
import { ValidationError } from "./validation-error.mjs";

function readWorkspacePackageNames(options = {}) {
  const names = [];
  const rootPkg = readJsonFile(join(ROOT, "package.json"));
  const workspaces = Array.isArray(rootPkg.workspaces) ? rootPkg.workspaces : [];

  for (const workspace of workspaces) {
    if (typeof workspace !== "string") {
      throw new ValidationError(
        `${join(ROOT, "package.json")}: workspaces に文字列でない要素があります。明示的なディレクトリーを指定してください（glob 非対応）。`,
      );
    }

    if (/[*?[\]{}!]/u.test(workspace)) {
      throw new ValidationError(
        `${join(ROOT, "package.json")}: workspaces の glob パターン ${JSON.stringify(workspace)} には対応していません。明示的なディレクトリーを指定してください。`,
      );
    }

    if (options.excludeTemplateDirs === true && TEMPLATE_PACKAGE_DIRS.includes(workspace)) {
      continue;
    }

    const pkgPath = join(ROOT, workspace, "package.json");

    if (!existsSync(pkgPath)) {
      continue;
    }

    const pkg = readJsonFile(pkgPath);

    if (typeof pkg.name === "string") {
      names.push(pkg.name);
    }
  }

  return names;
}

function findPlanProblem(plans, existingNames, removableDirs, kind, name, dir) {
  if (plans.some((plan) => plan.name === name)) {
    return `パッケージ名 ${name} が重複しています。別の名前にしてください。`;
  }

  if (existingNames.includes(name)) {
    return `パッケージ名 ${name} は既存のワークスペースと重複しています。別の名前にしてください。`;
  }

  if (plans.some((plan) => plan.dir === dir)) {
    return `配置先 ${dir} が重複しています。別の名前にしてください。`;
  }

  const target = join(ROOT, dir);

  if (
    existsSync(target) &&
    resolve(target) !== resolve(join(ROOT, "packages", kind)) &&
    !removableDirs.includes(dir)
  ) {
    return `配置先 ${dir} は既に存在します。別の名前にしてください。`;
  }
}

function sameStringSet(a, b) {
  if (a.length !== b.length) {
    return false;
  }

  const sortedA = a.toSorted();
  const sortedB = b.toSorted();

  return sortedA.every((value, index) => value === sortedB[index]);
}

function parsePnpmWorkspacePackages(content) {
  const normalized = content.replace(/^\uFEFF/u, "");
  const match = /^packages:[ \t]*/mu.exec(normalized);

  if (match === null) {
    return [];
  }

  const rest = normalized.slice(match.index + match[0].length);
  const flowStart = rest.search(/[^ \t\r\n]/u);

  if (flowStart < 0 || rest[flowStart] !== "[") {
    return [];
  }

  const flowEnd = rest.indexOf("]", flowStart);

  if (flowEnd < 0) {
    return [];
  }

  const entries = [];
  const pattern = /"(?<double>[^"]*)"|'(?<single>[^']*)'/gu;
  const flow = rest.slice(flowStart, flowEnd + 1);
  let entry;

  while ((entry = pattern.exec(flow)) !== null) {
    entries.push(entry.groups?.double ?? entry.groups?.single ?? "");
  }

  return entries;
}

function ensureInsideRoot(relativePath) {
  const resolved = resolve(ROOT, relativePath);

  if (resolved !== ROOT && !resolved.startsWith(`${ROOT}${sep}`)) {
    throw new ValidationError(
      `${relativePath}: リポジトリー外を指しています。別の名前にしてください。`,
    );
  }
}

export {
  sameStringSet,
  findPlanProblem,
  ensureInsideRoot,
  readWorkspacePackageNames,
  parsePnpmWorkspacePackages,
};
