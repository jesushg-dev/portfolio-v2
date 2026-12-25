import { consumeFixedWindowLimit } from "@/lib/rate-limit/consume-fixed-window";

import { reserveCvEmail } from "./rate-limit-cv-email";

jest.mock("@/lib/rate-limit/consume-fixed-window", () => ({
  consumeFixedWindowLimit: jest.fn(),
}));

const consume = jest.mocked(consumeFixedWindowLimit);

describe("reserveCvEmail", () => {
  beforeEach(() => consume.mockReset());

  it("takes one send of the visitor and one of the recipient", async () => {
    consume.mockResolvedValue(true);
    await expect(
      reserveCvEmail({} as never, "user-1", "ip", "a@b.com"),
    ).resolves.toBeUndefined();

    const keys = consume.mock.calls.map(([, limit]) => limit.key);
    expect(keys[0]).toBe("cv-email-ip:user-1:ip");
    expect(keys[1]).toMatch(/^cv-email-to:user-1:[0-9a-f]{64}$/);
  });

  it.each([
    ["visitor", [false]],
    ["recipient", [true, false]],
  ])("rejects when the limit of the %s is hit", async (_who, answers) => {
    for (const answer of answers) consume.mockResolvedValueOnce(answer);
    await expect(
      reserveCvEmail({} as never, "user-1", "ip", "a@b.com"),
    ).rejects.toMatchObject({ code: "TOO_MANY_REQUESTS" });
  });
});
