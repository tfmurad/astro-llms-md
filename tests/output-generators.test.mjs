import assert from "node:assert/strict";
import { test } from "node:test";
import {
  generateLlmsFullTxtContent,
  generateLlmsTxtContent,
  generateMarkdownFile,
} from "../dist/index.js";

function page(urlPath, title = "Page") {
  return {
    urlPath,
    filePath: null,
    title,
    description: "",
    content: "Body",
    source: "prerendered",
  };
}

test("applies explicit trailing-slash modes to canonical page URLs", () => {
  const about = page("/about");

  assert.match(
    generateMarkdownFile(about, "https://example.com", "always"),
    /url: "https:\/\/example\.com\/about\/"/,
  );
  assert.match(
    generateMarkdownFile(about, "https://example.com/", "never"),
    /url: "https:\/\/example\.com\/about"/,
  );
});

test("derives ignored trailing-slash mode from the Astro build format", () => {
  const pages = [page("/about", "About")];
  const directoryOutput = generateLlmsFullTxtContent(
    pages,
    "https://example.com",
    "Example",
    "ignore",
    "directory",
  );
  const fileOutput = generateLlmsFullTxtContent(
    pages,
    "https://example.com",
    "Example",
    "ignore",
    "file",
  );

  assert.match(directoryOutput, /URL: https:\/\/example\.com\/about\//);
  assert.match(fileOutput, /URL: https:\/\/example\.com\/about\n/);
});

test("links the root page to the generated index.md file", () => {
  const content = generateLlmsTxtContent(
    [page("/", "Home")],
    "https://example.com",
    "Example",
    "",
    true,
  );

  assert.match(content, /\[Home\]\(https:\/\/example\.com\/index\.md\)/);
  assert.doesNotMatch(content, /home\.md/);
});
