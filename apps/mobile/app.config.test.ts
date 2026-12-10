import { DEFAULT_HOSTED_APP_URL } from "@t3tools/shared/connectAuth";
import { afterEach, expect, it, vi } from "vite-plus/test";

// Keep config parsing independent of local env files and build credentials.
vi.mock("../../scripts/lib/public-config.ts", () => ({
  loadRepoEnv: () => ({ APP_VARIANT: process.env.APP_VARIANT }),
}));

afterEach(() => {
  vi.unstubAllEnvs();
});

async function loadConfig(variant: string | undefined) {
  vi.resetModules();
  vi.stubEnv("APP_VARIANT", variant);
  return (await import("./app.config.ts")).default;
}

it.each(["prod"])("rejects APP_VARIANT=%j before selecting production IDs", async (value) => {
  await expect(loadConfig(value)).rejects.toThrow(
    "APP_VARIANT must be development, preview, or production.",
  );
});

it.each([
  [undefined, "io.github.rustsoham.duet3", "duet3"],
  ["production", "io.github.rustsoham.duet3", "duet3"],
  ["preview", "io.github.rustsoham.duet3.preview", "duet3-preview"],
  ["development", "io.github.rustsoham.duet3.dev", "duet3-dev"],
])("uses duet3's own identifiers for APP_VARIANT=%j", async (value, identifier, scheme) => {
  const config = await loadConfig(value);
  expect(config.ios?.bundleIdentifier).toBe(identifier);
  expect(config.android?.package).toBe(identifier);
  expect(config.scheme).toBe(scheme);
  // app.t3.codes vouches only for T3 Code's identifiers, so duet3 claims none of its links.
  const host = new URL(DEFAULT_HOSTED_APP_URL).host;
  expect(config.ios?.associatedDomains).not.toContain(`applinks:${host}`);
  expect(config.android?.intentFilters ?? []).toEqual([]);
});

it("ships with T3 Code's update server and telemetry endpoints turned off", async () => {
  const config = await loadConfig(undefined);
  expect(config.updates?.enabled).toBe(false);
  expect(config.updates?.url).toBeUndefined();
  expect(config.owner).toBeUndefined();
  expect(config.extra?.eas?.projectId).toBeUndefined();
  expect(config.extra?.observability?.tracesUrl).toBeNull();
  expect(config.ios?.appleTeamId).toBeUndefined();
});
