// The "## Headings" of the home page (src/index.md), so that every page with
// the sidebar can link to them.
const fs = require("fs");
const path = require("path");
const anchor = require("markdown-it-anchor");

module.exports = () =>
    fs
        .readFileSync(path.join(__dirname, "../index.md"), "utf8")
        .replace(/\{%-?\s*comment\s*-?%\}[\s\S]*?\{%-?\s*endcomment\s*-?%\}/g, "")
        .split(/\r?\n/)
        .filter((line) => /^## /.test(line))
        .map((line) => line.slice(3).trim())
        .map((title) => ({ title, id: anchor.defaults.slugify(title) }));
