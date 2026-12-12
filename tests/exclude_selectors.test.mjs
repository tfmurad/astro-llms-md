import assert from "node:assert/strict";
import { test } from "node:test";
import {
  DEFAULT_NOISE_SELECTORS,
  processHtml,
} from "../dist/index.js";

function wrap(inner) {
  return `<html><body><main>${inner}</main></body></html>`;
}

test("[data-llms-ignore] is always stripped", async () => {
  const html = wrap(
    "<p>Keep this.</p><section data-llms-ignore><p>Drop this.</p></section>",
  );
  const { content } = await processHtml(html);
  assert.equal(content.trim(), "Keep this.");
});

test("excludeSelectors strips matching elements before conversion", async () => {
  const html = wrap(
    '<p>Keep this.</p><div class="promo"><p>Drop this.</p></div><form><input></form>',
  );
  const { content } = await processHtml(html, {
    exclude_selectors: [".promo", "form"],
  });
  assert.equal(content.trim(), "Keep this.");
});

test("nothing extra is stripped without excludeSelectors", async () => {
  const html = wrap(
    '<p>Keep this.</p><nav>Navigation</nav><aside>Sidebar</aside>' +
      '<footer>Footer</footer><form>Form</form>',
  );
  const { content } = await processHtml(html);
  assert.match(content, /Keep this\./);
  assert.match(content, /Navigation/);
  assert.match(content, /Sidebar/);
  assert.match(content, /Footer/);
  assert.match(content, /Form/);
});

test("DEFAULT_NOISE_SELECTORS is an opt-in preset", async () => {
  const html = wrap(
    '<p>Keep this.</p><nav>Navigation</nav><aside>Sidebar</aside>' +
      '<footer>Footer</footer><form>Form</form>',
  );
  const { content } = await processHtml(html, {
    exclude_selectors: [...DEFAULT_NOISE_SELECTORS],
  });
  assert.equal(content.trim(), "Keep this.");
});
