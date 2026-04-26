// Vitest global setup. Keep small.
import { afterEach, beforeAll } from "vitest";

beforeAll(() => {
  // Ensure GitHub API token isn't required in tests.
  process.env.GITHUB_API_TOKEN ??= "test-token";
});

afterEach(() => {
  // No-op — each test cleans its own tmpdirs.
});
