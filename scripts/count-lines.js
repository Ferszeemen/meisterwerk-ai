/* eslint-disable @typescript-eslint/no-require-imports -- Node CommonJS utility */
const fs = require("fs");
const path = require("path");

const extensions = new Set([
  ".ts",
  ".tsx",
  ".css",
]);

const ignoredDirectories = new Set([
  "node_modules",
  ".next",
  "dist",
  "build",
  ".git",
]);

let totalLines = 0;
let totalFiles = 0;

const results = [];

function scanDirectory(directory) {
  const entries = fs.readdirSync(
    directory,
    {
      withFileTypes: true,
    }
  );

  for (const entry of entries) {
    const fullPath = path.join(
      directory,
      entry.name
    );

    if (entry.isDirectory()) {
      if (
        ignoredDirectories.has(
          entry.name
        )
      ) {
        continue;
      }

      scanDirectory(fullPath);
      continue;
    }

    const extension =
      path.extname(entry.name);

    if (!extensions.has(extension)) {
      continue;
    }

    const content =
      fs.readFileSync(
        fullPath,
        "utf8"
      );

    const lines =
      content.length === 0
        ? 0
        : content.split(/\r?\n/).length;

    totalFiles++;
    totalLines += lines;

    results.push({
      file: path.relative(
        process.cwd(),
        fullPath
      ),
      lines,
    });
  }
}

scanDirectory(process.cwd());

results.sort(
  (a, b) => b.lines - a.lines
);

console.log("");
console.log("=== FILES ===");
console.log("");

for (const result of results) {
  console.log(
    String(result.lines).padStart(6),
    result.file
  );
}

console.log("");
console.log("====================");
console.log("Files:", totalFiles);
console.log("Total lines:", totalLines);
console.log("====================");
