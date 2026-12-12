import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { test } from "node:test";
import { pathToFileURL } from "node:url";
import llmsIntegration from "../dist/index.js";

test("inherits Astro URL settings and writes the root page as index.md", async (t) => {
  const distDir = await fs.mkdtemp(
    path.join(os.tmpdir(), "astro-llms-md-integration-"),
  );
  t.after(() => fs.rm(distDir, { recursive: true, force: true }));

  await Promise.all([
    fs.writeFile(
      path.join(distDir, "index.html"),
      "<html><body><main><h1>Home</h1><p>Welcome.</p></main></body></html>",
    ),
    fs.writeFile(
      path.join(distDir, "api.html"),
      "<html><body><main><h1>API</h1></main></body></html>",
    ),
    fs.writeFile(
      path.join(distDir, "_health.html"),
      "<html><body><main><h1>Health</h1></main></body></html>",
    ),
  ]);

  const errors = [];
  const logger = {
    info() {},
    warn(message) {
      errors.push(message);
    },
    error(message) {
      errors.push(message);
    },
  };
  const integration = llmsIntegration({
    generateLlmsTxt: false,
    generateLlmsFullTxt: false,
  });

  await integration.hooks["astro:config:setup"]({
    config: {
      site: new URL("https://example.com/"),
      root: pathToFileURL(distDir + path.sep),
      base: "/",
      trailingSlash: "ignore",
      build: { format: "directory" },
    },
    logger,
  });
  await integration.hooks["astro:build:done"]({
    dir: pathToFileURL(distDir + path.sep),
    logger,
  });

  assert.deepEqual(errors, []);
  const markdown = await fs.readFile(path.join(distDir, "index.md"), "utf8");
  assert.match(markdown, /url: "https:\/\/example\.com\/"/);
  await assert.rejects(fs.access(path.join(distDir, "home.md")));
  await assert.rejects(fs.access(path.join(distDir, "api.md")));
  await assert.rejects(fs.access(path.join(distDir, "_health.md")));
});
