
"use strict";

const fs = require("fs");
const path = require("path");

// Usage: node update-version.js <version> <file1> [file2 ...]
const [,, newVersion, ...files] = process.argv;

if (!newVersion || files.length === 0) {
  console.error("Usage: update-version.js <version> <file1> [file2 ...]");
  process.exit(1);
}

// Full SemVer pattern
const semverRegex = /^[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?$/;
if (!semverRegex.test(newVersion)) {
  console.error("Invalid version format. Use full semver: X.Y.Z, X.Y.Z-alpha, etc.");
  process.exit(1);
}

// Regex to find lines ending with "# x-patch-semver"
const targetLineRegex = /^(.*?)(#\s*x-patch-semver)\s*$/gm;
// Regex to find versions within a line
const versionFindRegex = /[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z.-]+)?(?:\+[0-9A-Za-z.-]+)?/g;

for (const file of files) {
  const filePath = path.resolve(file);

  try {
    let content = fs.readFileSync(filePath, "utf8");

    // Only update versions in lines that match the target marker
    content = content.replace(targetLineRegex, (_, before, marker) => {
      const updatedBefore = before.replace(versionFindRegex, newVersion);
      return `${updatedBefore}${marker}`;
    });

    fs.writeFileSync(filePath, content, "utf8");
  } catch (err) {
    console.error(`Error processing "${filePath}": ${err.message}`);
    process.exit(1);
  }
}
