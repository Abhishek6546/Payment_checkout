import childProcess from "node:child_process";
import { EventEmitter } from "node:events";
import { syncBuiltinESMExports } from "node:module";

const originalExec = childProcess.exec;

function createCompletedChildProcess() {
  const child = new EventEmitter();
  child.stdout = new EventEmitter();
  child.stderr = new EventEmitter();
  child.kill = () => true;
  child.pid = process.pid;

  return child;
}

childProcess.exec = function patchedExec(command, options, callback) {
  const normalizedCommand = String(command || "").trim().toLowerCase();

  if (process.platform === "win32" && normalizedCommand === "net use") {
    const done = typeof options === "function" ? options : callback;
    const child = createCompletedChildProcess();

    process.nextTick(() => {
      done?.(null, "", "");
      child.emit("exit", 0);
      child.emit("close", 0);
    });

    return child;
  }

  return originalExec.apply(this, arguments);
};

syncBuiltinESMExports();
