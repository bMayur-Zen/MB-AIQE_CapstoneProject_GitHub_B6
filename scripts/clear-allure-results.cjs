const { rmSync } = require("node:fs");
const { resolve } = require("node:path");

rmSync(resolve(process.cwd(), "allure-results"), {
  recursive: true,
  force: true,
});
