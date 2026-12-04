import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { updateJsonFile } from "./file-io.mjs";
import { readTextOrThrow } from "./read-text-or-throw.mjs";
import { ROOT } from "./template-constants.mjs";
import { replaceOrThrow } from "./text-replacements.mjs";

const README_DOCUMENT_LINK_PATTERN = /\[Document\]\([^)]+\)/gu;
const README_SITE_URL_PATTERN = /https:\/\/[A-Za-z0-9._-]+\.github\.io\/[A-Za-z0-9._-]+\/?/gu;
const LICENSE_COPYRIGHT_PATTERN = /^Copyright \(c\) 2026-present, .+$/gmu;

function readReadmeTitle(path) {
  const firstLine = readTextOrThrow(path).split(/\r?\n/u)[0];

  if (firstLine === undefined || firstLine.trim() === "") {
    throw new Error(`${path}: 1行目が空のためタイトルを置換できません。`);
  }

  return firstLine;
}

function replacePatternOrThrow(path, pattern, replacement, label) {
  const content = readTextOrThrow(path);
  const matches = content.match(pattern);

  if (matches === null || matches.length !== 1) {
    throw new Error(
      `${path}: ${label} が ${matches?.length ?? 0} 箇所見つかりました（期待値: 1）。`,
    );
  }

  writeFileSync(path, content.replace(pattern, replacement));
}

function replaceReadmeSiteUrl(readmePath, siteUrl) {
  const content = readTextOrThrow(readmePath);
  const docMatches = content.match(README_DOCUMENT_LINK_PATTERN);

  if (docMatches !== null && docMatches.length === 1) {
    writeFileSync(
      readmePath,
      content.replaceAll(README_DOCUMENT_LINK_PATTERN, `[Document](${siteUrl})`),
    );
    return;
  }

  replacePatternOrThrow(readmePath, README_SITE_URL_PATTERN, siteUrl, "サイト URL");
}

function replaceLicenseCopyright(licensePath, owner) {
  replacePatternOrThrow(
    licensePath,
    LICENSE_COPYRIGHT_PATTERN,
    `Copyright (c) 2026-present, ${owner}`,
    "著作権表記",
  );
}

/**
 * @typedef {object} PackageCustomization
 * @property {string} repositoryUrl 設定する repository.url です。
 * @property {string} homepage 設定する homepage です。
 * @property {string} owner LICENSE の著作権者名です。
 * @property {string} siteUrl 置換先のサイト URL です。
 * @property {string} [rootDir] リポジトリーのルートです。既定値はテンプレートのルートです。
 */

function customizePackage(plan, customization) {
  const rootDir = customization.rootDir ?? ROOT;
  const pkgDir = join(rootDir, plan.dir);
  const pkgPath = join(pkgDir, "package.json");
  updateJsonFile(pkgPath, (data) => {
    data.name = plan.name;
    data.homepage = customization.homepage;
    const repository = data.repository;

    if (typeof repository !== "object" || repository === null || Array.isArray(repository)) {
      throw new Error(`${pkgPath}: repository がオブジェクトではありません。`);
    }

    repository.url = customization.repositoryUrl;
    repository.directory = plan.dir;
  });

  const readmePath = join(pkgDir, "README.md");
  const currentTitle = readReadmeTitle(readmePath);
  replaceOrThrow(readmePath, currentTitle, `# ${plan.name}`);
  replaceReadmeSiteUrl(readmePath, customization.siteUrl);
  replaceLicenseCopyright(join(pkgDir, "LICENSE"), customization.owner);
}

function customizeTemplatePackage(templateDir, customization) {
  const rootDir = customization.rootDir ?? ROOT;
  const fullDir = join(rootDir, templateDir);
  const pkgPath = join(fullDir, "package.json");
  updateJsonFile(pkgPath, (data) => {
    data.homepage = customization.homepage;
    const repository = data.repository;

    if (typeof repository !== "object" || repository === null || Array.isArray(repository)) {
      throw new Error(`${pkgPath}: repository がオブジェクトではありません。`);
    }

    repository.url = customization.repositoryUrl;
  });

  replaceReadmeSiteUrl(join(fullDir, "README.md"), customization.siteUrl);
  replaceLicenseCopyright(join(fullDir, "LICENSE"), customization.owner);
}

export {
  customizePackage,
  README_SITE_URL_PATTERN,
  customizeTemplatePackage,
  LICENSE_COPYRIGHT_PATTERN,
  README_DOCUMENT_LINK_PATTERN,
};
