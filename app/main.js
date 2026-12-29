const { readFileSync } = require("node:fs");

function main([flag, pattern]) {
  if (flag !== "-E" || pattern === undefined) {
    console.error("Usage: grep -E PATTERN");
    return 2;
  }

  let regex;
  try {
    regex = new RegExp(pattern);
  } catch (error) {
    console.error(error.message);
    return 2;
  }

  const input = readFileSync(0, "utf8");
  if (!input.length) return 1;
  // A final line terminator does not create another empty input line.
  const lines = input.replace(/\r?\n$/, "").split(/\r?\n/);
  return lines.some((line) => regex.test(line)) ? 0 : 1;
}

process.exitCode = main(process.argv.slice(2));
