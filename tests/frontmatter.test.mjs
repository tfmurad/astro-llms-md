import { test } from "node:test";
import assert from "node:assert/strict";
import { generateMarkdownFile } from "../dist/index.js";

function parseJsonCompatibleFrontmatter(markdown) {
  const frontmatter = markdown.split("---\n")[1];

  return Object.fromEntries(
    frontmatter.trimEnd().split("\n").map((line) => {
      const separator = line.indexOf(": ");
      return [
        line.slice(0, separator),
        JSON.parse(line.slice(separator + 2)),
      ];
    }),
  );
}

test("generates valid frontmatter without changing escaped or multiline text", () => {
  const page = {
    title: 'Line one\nLine two with literal \\n, \\t, and "quotes"',
    urlPath: '/docs/"quoted"',
    description: "Paths like C:\\Users\\me\nSecond line\u0085after NEL",
    content: "Body",
  };
  const siteUrl = "https://example.com";

  const markdown = generateMarkdownFile(page, siteUrl);
  const frontmatter = parseJsonCompatibleFrontmatter(markdown);

  assert.deepEqual(frontmatter, {
    title: page.title,
    url: siteUrl + page.urlPath,
    description: page.description,
  });
  assert.equal(markdown.split("---\n")[1].trimEnd().split("\n").length, 3);
});
