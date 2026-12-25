import { consumeFixedWindowLimit } from "@/lib/rate-limit/consume-fixed-window";
import { isRequestAllowed } from "./is-request-allowed";

jest.mock("@/server/db", () => ({ db: {} }));
jest.mock("@/lib/rate-limit/consume-fixed-window", () => ({
  consumeFixedWindowLimit: jest.fn(),
}));

const consume = jest.mocked(consumeFixedWindowLimit);
const headers = new Headers({ "x-real-ip": "190.1.2.3" });
const limit = { scope: "cv-file", windowMs: 60_000, max: 2 };

describe("isRequestAllowed", () => {
  it("counts per scope and hashed address", async () => {
    consume.mockResolvedValueOnce(false);
    await expect(isRequestAllowed(headers, limit)).resolves.toBe(false);

    const [, input] = consume.mock.calls[0];
    expect(input).toMatchObject({ windowMs: 60_000, max: 2 });
    expect(input.key).toMatch(/^cv-file:[0-9a-f]{32}$/);
  });

  it("lets the request through when the counter cannot be stored", async () => {
    const error = jest.spyOn(console, "error").mockReturnValue(undefined);
    consume.mockRejectedValueOnce(new Error("down"));
    await expect(isRequestAllowed(headers, limit)).resolves.toBe(true);
    error.mockRestore();
  });
});
