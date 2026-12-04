const RESERVED_NAMES = new Set(["node_modules", "favicon.ico"]);

const PACKAGE_NAME_PATTERN = /^[a-z0-9][a-z0-9-._~]*$/u;

const PACKAGE_NAME_HINT =
  "小文字の英数字で始め、小文字の英数字・`-`・`.`・`_`・`~` のみを使用してください。";

function reservedNameError(value) {
  if (RESERVED_NAMES.has(value.toLowerCase())) {
    return "その名前は予約されているため使用できません。";
  }
}

function validateProjectName(value) {
  if (value.trim() === "") {
    return "値を入力してください。";
  }

  if (value !== value.trim()) {
    return "前後の空白は使用できません。";
  }

  if (value.length > 100) {
    return "100 文字以下にしてください。";
  }

  // oxlint-disable-next-line no-control-regex
  if (/[\u0000-\u001F\u007F]/u.test(value)) {
    return "改行や制御文字は使用できません。";
  }
}

function validateOwnerName(value) {
  if (value.length > 39 || !/^[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?$/u.test(value)) {
    return "GitHub のユーザー名・Organization 名の形式にしてください。";
  }
}

function validateRepoName(value) {
  if (value === "." || value === ".." || /^\.+$/u.test(value)) {
    return "`.` や `..` は使用できません。";
  }

  if (value.endsWith(".")) {
    return "末尾に `.` は使用できません。";
  }

  if (value.length > 100 || !/^[A-Za-z0-9_.-]+$/u.test(value)) {
    return "英数字・`-`・`_`・`.` のみを使用してください。";
  }
}

function validateScopeName(value) {
  if (!PACKAGE_NAME_PATTERN.test(value)) {
    return PACKAGE_NAME_HINT;
  }

  return reservedNameError(value);
}

function validatePackageName(value) {
  if (value.length === 0 || value.length > 214) {
    return "1 文字以上 214 文字以下にしてください。";
  }

  if (/[A-Z]/u.test(value)) {
    return "大文字は使用できません。小文字にしてください。";
  }

  if (/\s/u.test(value)) {
    return "空白は使用できません。";
  }

  if (value.startsWith(".") || value.startsWith("_")) {
    return "`.` や `_` で始めることはできません。";
  }

  const reservedError = reservedNameError(value);

  if (reservedError !== undefined) {
    return reservedError;
  }

  if (!value.includes("/")) {
    return PACKAGE_NAME_PATTERN.test(value) ? undefined : PACKAGE_NAME_HINT;
  }

  const match = value.match(/^@(?<scope>[^/]+)\/(?<packageName>.+)$/u);
  const scope = match?.groups?.scope;
  const packageName = match?.groups?.packageName;

  if (scope === undefined || packageName === undefined) {
    return "`@scope/name` 形式にしてください。";
  }

  const scopeError = validateScopeName(scope);

  if (scopeError !== undefined) {
    return `スコープが不正です。${scopeError}`;
  }

  if (!PACKAGE_NAME_PATTERN.test(packageName)) {
    return `パッケージ名部分は${PACKAGE_NAME_HINT}`;
  }

  return reservedNameError(packageName);
}

function validateSlugName(value) {
  if (value.endsWith(".") || value.endsWith("-")) {
    return "末尾に `.` や `-` は使用できません。";
  }

  if (value.includes("/") || value.includes("\\")) {
    return "`/` や `\\` は使用できません。単一の名前を指定してください。";
  }

  const error = validatePackageName(value);

  if (error !== undefined) {
    return error;
  }

  const rootName = `${value}-monorepo`;
  const rootError = validatePackageName(rootName);

  if (rootError !== undefined) {
    return `「${rootName}」が不正なパッケージ名になります。${rootError}`;
  }
}

export {
  validateRepoName,
  validateSlugName,
  validateOwnerName,
  validateScopeName,
  validatePackageName,
  validateProjectName,
};
