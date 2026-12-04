import { writeFileSync } from "node:fs";
import { join } from "node:path";

import { readTextOrThrow } from "./read-text-or-throw.mjs";
import { ROOT } from "./template-constants.mjs";
import { ValidationError } from "./validation-error.mjs";

function readJsonFile(path) {
  const content = readTextOrThrow(path, ValidationError);
  let data;

  try {
    data = JSON.parse(content);
  } catch (error) {
    throw new ValidationError(
      `${path}: JSON として解析できません。${error instanceof Error ? error.message : String(error)}`,
    );
  }

  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    throw new ValidationError(`${path}: JSON オブジェクトではありません。`);
  }

  return data;
}

function updateJsonFile(path, update) {
  let data;

  try {
    data = readJsonFile(path);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);

    throw new Error(detail, { cause: error });
  }

  update(data);
  try {
    writeFileSync(path, `${JSON.stringify(data, null, 2)}\n`);
  } catch (error) {
    throw new Error(
      `${path}: ファイルを書き込めません。${error instanceof Error ? error.message : String(error)}`,
      { cause: error },
    );
  }
}

function readPackageReadmeTitle(pkgDir) {
  const readmePath = join(ROOT, pkgDir, "README.md");
  const content = readTextOrThrow(readmePath, ValidationError);
  const firstLine = content.split(/\r?\n/u)[0];

  if (firstLine === undefined || firstLine.trim() === "") {
    throw new ValidationError(
      `${readmePath}: 1行目が空のためタイトルを置換できません。テンプレート構成を確認してください。`,
    );
  }

  return firstLine;
}

export { readJsonFile, updateJsonFile, readPackageReadmeTitle };
