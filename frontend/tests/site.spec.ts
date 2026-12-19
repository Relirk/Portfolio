import { expect, test, type Page } from "@playwright/test";
import { allProjects, projectPath, projects } from "../src/data/projects";

const game = projects.game.find(({ preview }) => preview)!;

/** Collects what the browser complains about. */
function watchErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("response", (response) => {
    if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`);
  });
  return errors;
}

/** Opens a page and waits until React answers clicks and keys on it. */
async function visit(page: Page, route: string) {
  await page.goto(route);
  await page.waitForFunction(() =>
    Object.keys(document.querySelector("main a")!).some((key) => key.startsWith("__reactProps")),
  );
}

const routes = ["/", "/projects", projectPath(game)];

for (const route of routes) {
  test(`${route} loads clean and fits the screen`, async ({ page }) => {
    const errors = watchErrors(page);
    await visit(page, route);
    await expect(page.locator("h1")).toBeVisible();
    for (const section of await page.locator("main section, footer").all()) {
      await section.scrollIntoViewIfNeeded();
    }
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBe(0);
    expect(errors).toEqual([]);
  });
}

test("a card opens the modal and Escape or back closes it", async ({ page }) => {
  await visit(page, "/projects");
  const card = page.locator("#game [data-card]").first();
  await card.focus();
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("heading")).toHaveText(projects.game[0].title);
  await expect(page).toHaveURL(`/projects#id-${projects.game[0].id}`);

  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(page).toHaveURL("/projects");

  await card.focus();
  await page.keyboard.press("Enter");
  await expect(dialog).toBeVisible();
  await page.goBack();
  await expect(dialog).toBeHidden();
});

test("every project opens from its address", async ({ page }) => {
  test.slow();
  await visit(page, `/projects#id-${allProjects[0].id}`);
  await expect(page.getByRole("dialog")).toBeVisible();
  for (const { id, title } of allProjects) {
    await page.evaluate((hash) => {
      window.location.hash = hash;
    }, `id-${id}`);
    await expect(page.locator("#modal-title")).toHaveText(title);
  }
});

test("dragging the home deck changes the card and opens nothing", async ({ page, isMobile }) => {
  test.skip(isMobile, "Playwright has no touch drag");
  await visit(page, "/");
  const front = page.locator("[data-card][aria-current]");
  // The deck answers once it has placed the cards.
  await expect(front).toHaveAttribute("style", /transform/);
  await front.scrollIntoViewIfNeeded();
  const before = await front.getAttribute("data-card");
  const box = (await front.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width * 0.7, y);
  await page.mouse.down();
  await page.mouse.move(box.x - box.width * 0.4, y, { steps: 12 });
  await page.mouse.up();
  await expect(front).not.toHaveAttribute("data-card", before!);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("arrow keys walk through the home deck", async ({ page }) => {
  await visit(page, "/");
  const front = page.locator("[data-card][aria-current]");
  // The deck answers once it has placed the cards.
  await expect(front).toHaveAttribute("style", /transform/);
  await front.focus();
  await page.keyboard.press("ArrowRight");
  await expect(front).toHaveAttribute("data-card", "3");
  await expect(front).toBeFocused();
});

test("the clip of a game plays in the modal and can be paused", async ({ page, browserName }) => {
  // The WebKit that Playwright builds for Windows has no video decoders.
  test.skip(browserName === "webkit" && process.platform === "win32");
  await visit(page, `/projects#id-${game.id}`);
  await page.getByRole("button", { name: "Pausar o vídeo" }).click();
  const time = () => page.locator("dialog video").evaluate((video: HTMLVideoElement) => video.currentTime);
  expect(await time()).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Ver em movimento" })).toBeVisible();
});

test("project pages link to each other and to the list", async ({ page }) => {
  await visit(page, projectPath(projects.game[1]));
  await expect(page.locator("h1")).toContainText(projects.game[1].title);
  await page.getByRole("link", { name: /^Próximo/ }).click();
  await expect(page).toHaveURL(projectPath(projects.game[2]));
  await page.getByRole("link", { name: "Todos os projetos" }).click();
  await expect(page).toHaveURL("/projects#game");
});

test("the gamepad opens the hidden game", async ({ page }) => {
  test.slow();
  const errors = watchErrors(page);
  await visit(page, "/");
  const dialog = page.getByRole("dialog", { name: "Player 2" });
  // Sent straight to the button: while the page settles, a click at its position
  // can land on the e-mail link next to it and leave the site.
  await expect(async () => {
    if (!(await dialog.isVisible())) {
      await page
        .getByRole("button", { name: "Aperte start" })
        .dispatchEvent("click", undefined, { timeout: 2000 });
    }
    await expect(dialog.getByText("Você achou o player 2")).toBeVisible({ timeout: 4000 });
  }).toPass();
  // Nobody jumps, so the first obstacle ends the run.
  await page.keyboard.press("Space");
  await expect(dialog.getByText("Você achou o player 2")).toBeHidden();
  await expect(dialog.getByText(/Novo recorde|Fim de jogo/)).toBeVisible({ timeout: 60_000 });
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the hidden game has sound and the page behind it stops", async ({ page }) => {
  test.slow();
  // Notes what is sent to the speakers.
  await page.addInitScript(() => {
    const played: string[] = [];
    Object.assign(window, { played });
    if (!("AudioContext" in window)) return;
    const start = AudioBufferSourceNode.prototype.start;
    AudioBufferSourceNode.prototype.start = function (...args) {
      const samples = this.buffer!.getChannelData(0);
      const loud = samples.some((value) => Math.abs(value) > 0.05);
      if (loud) played.push(this.loop ? "music" : "effect");
      return start.apply(this, args);
    };
  });
  const played = () => page.evaluate(() => (window as unknown as { played: string[] }).played);
  const place = () => page.evaluate(() => [window.scrollY, document.documentElement.scrollHeight]);
  const frozen = () =>
    page.locator("main").evaluate((main) => getComputedStyle(main).contentVisibility === "hidden");

  await visit(page, "/");
  const start = page.getByRole("button", { name: "Aperte start" });
  const dialog = page.getByRole("dialog", { name: "Player 2" });
  await expect(async () => {
    // By keyboard, because a click does not focus a button in Safari.
    if (!(await dialog.isVisible())) await start.press("Enter", { timeout: 2000 });
    await expect(dialog).toBeVisible({ timeout: 4000 });
  }).toPass();
  const before = await place();
  expect(await frozen()).toBe(true);

  await page.keyboard.press("Space");
  // The WebKit that Playwright builds for Windows has no sound; the game runs without it.
  const audible = await page.evaluate(() => "AudioContext" in window);
  if (audible) await expect.poll(played).toContain("music");
  await expect(dialog.getByText(/Novo recorde|Fim de jogo/)).toBeVisible({ timeout: 60_000 });
  if (audible) expect(await played()).toContain("effect");

  const sound = dialog.getByRole("button", { name: "Som" });
  await expect(sound).toHaveAttribute("aria-pressed", "true");
  await sound.click();
  await expect(sound).toHaveAttribute("aria-pressed", "false");
  await expect(sound).not.toBeFocused();

  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  expect(await frozen()).toBe(false);
  expect(await place()).toEqual(before);
  await expect(start).toBeFocused();
});

test("breaking every item of the hero opens the hidden game", async ({ page, isMobile }) => {
  test.skip(isMobile, "the items are small and partly off screen");
  test.slow();
  await visit(page, "/");
  const dialog = page.getByRole("dialog", { name: "Player 2" });
  // The items orbit, so the clicks sweep the area until all of them broke.
  await expect(async () => {
    await page.evaluate(() => {
      const canvas = document.querySelector("main canvas")!;
      const { left, top, width, height } = canvas.getBoundingClientRect();
      for (let x = 20; x < width; x += 40) {
        for (let y = 20; y < height; y += 40) {
          canvas.parentElement!.dispatchEvent(
            new PointerEvent("pointerdown", { clientX: left + x, clientY: top + y }),
          );
        }
      }
    });
    await expect(dialog).toBeVisible({ timeout: 500 });
  }).toPass();
});

test.describe("with reduced motion", () => {
  test.use({ contextOptions: { reducedMotion: "reduce" } });

  test("nothing moves on its own", async ({ page }) => {
    await visit(page, `/projects#id-${game.id}`);
    await expect(page.getByRole("button", { name: "Ver em movimento" })).toBeVisible();
    const running = () =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (animation) =>
                animation.playState === "running" && animation.timeline instanceof DocumentTimeline,
            ).length,
      );
    await expect.poll(running).toBe(0);
  });
});
