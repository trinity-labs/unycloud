// Usage: node scripts/login-form.browser-test.cjs <login URL> with playwright-core.
// A fresh profile checks interaction only. Test saved accounts separately.
const assert = require("node:assert/strict");
const { chromium } = require("playwright-core");

(async () => {
  const url = new URL(process.argv[2]);
  const browser = await chromium.launch({
    executablePath: process.env.CHROMIUM_PATH || "/usr/bin/chromium",
  });
  try {
    for (const width of [390, 1280]) {
      for (const theme of ["light", "dark"]) {
        const mobile = width === 390;
        const page = await browser.newPage({
          viewport: { width, height: 840 },
          hasTouch: mobile,
          isMobile: mobile,
        });
        await page.addInitScript((value) => {
          localStorage.setItem("unycloudTheme", value);
        }, theme);
        await page.goto(url.href, { waitUntil: "domcontentloaded" });
        const input = page.locator("#username");
        await input.waitFor({ state: "visible" });
        await page.locator("#loading").waitFor({ state: "detached" });
        assert.equal(await page.locator("html").getAttribute("class"), theme);
        assert.equal(
          await input.getAttribute("name"),
          "unycloud_signin_username",
        );
        assert.equal(await input.getAttribute("autocomplete"), "username");
        assert.equal(await input.isEditable(), true);
        assert.equal(
          await input.evaluate((field) => {
            const box = field.getBoundingClientRect();
            return [0.1, 0.5, 0.9].every(
              (x) =>
                document.elementFromPoint(
                  box.x + x * box.width,
                  box.y + box.height / 2,
                ) === field,
            );
          }),
          true,
        );
        if (mobile) await input.tap();
        else await input.click();
        assert.equal(
          await input.evaluate((field) => document.activeElement === field),
          true,
        );
        await page.keyboard.type("login-check");
        assert.equal(await input.inputValue(), "login-check");
        const password = page.locator("form:has(#username) #password");
        assert.equal(
          await password.getAttribute("autocomplete"),
          "current-password",
        );
        assert.equal(await password.inputValue(), "");
        await page.close();
        console.log(width, theme, "Username accepts input");
      }
    }
  } finally {
    await browser.close();
  }
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
