import { existsSync, readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = fileURLToPath(new URL("../../", import.meta.url));
const nativeRequire = createRequire(import.meta.url);

export function loadProjectModule(relativePath, mocks = {}) {
  const cache = new Map();

  function load(path) {
    const absolute = [path, `${path}.ts`, `${path}.tsx`, join(path, "index.ts")]
      .find(existsSync);
    if (!absolute) throw new Error(`Module not found: ${path}`);
    if (cache.has(absolute)) return cache.get(absolute);

    const record = { exports: {} };
    cache.set(absolute, record.exports);

    const source = readFileSync(absolute, "utf8");
    const compiled = ts.transpileModule(source, {
      fileName: absolute,
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText;

    const localRequire = (specifier) => {
      if (Object.hasOwn(mocks, specifier)) return mocks[specifier];
      if (specifier === "server-only") return {};
      if (specifier.startsWith("@/")) return load(resolve(root, specifier.slice(2)));
      if (specifier.startsWith("./") || specifier.startsWith("../"))
        return load(resolve(dirname(absolute), specifier));
      return nativeRequire(specifier);
    };

    new Function("require", "module", "exports", compiled)(
      localRequire, record, record.exports,
    );
    return record.exports;
  }

  return load(resolve(root, relativePath));
}
