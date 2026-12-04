import { spawnSync } from "node:child_process";

import { ROOT } from "./template-constants.mjs";

function runCommand(command, args, label) {
  const result = spawnSync(command, args, {
    cwd: ROOT,
    stdio: "inherit",
  });

  if (result.error !== undefined) {
    console.error(`${label} を起動できませんでした。${result.error.message}`);

    return false;
  }

  if (result.status !== 0) {
    console.error(
      `${label} が失敗しました（終了コード: ${result.status ?? "不明"}${result.signal === null || result.signal === undefined ? "" : `、シグナル: ${result.signal}`}）。`,
    );

    return false;
  }

  return true;
}

function runPnpmInstall() {
  return runCommand("pnpm", ["install"], "pnpm install");
}

export { runCommand, runPnpmInstall };
