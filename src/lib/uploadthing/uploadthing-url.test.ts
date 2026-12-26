import { fetchUploadThingFile, isUploadThingUrl } from "./uploadthing-url";

const originalFetch = global.fetch;
afterEach(() => {
  global.fetch = originalFetch;
});

describe("isUploadThingUrl", () => {
  it.each(["https://utfs.io/f/abc", "https://0x95s0sprv.ufs.sh/f/abc"])(
    "accepts %s",
    (url) => {
      expect(isUploadThingUrl(url)).toBe(true);
    },
  );

  it.each([
    "http://utfs.io/f/abc",
    "http://169.254.169.254/latest/meta-data",
    "https://localhost/admin",
    "https://evil-ufs.sh/f/abc",
    "https://ufs.sh.evil.com/f/abc",
    "https://ufs.sh@evil.com/f/abc",
    "not a url",
  ])("rejects %s", (url) => {
    expect(isUploadThingUrl(url)).toBe(false);
  });
});

describe("fetchUploadThingFile", () => {
  it("never requests other hosts nor follows redirects", async () => {
    const fetchMock = jest.fn().mockResolvedValue({ ok: true });
    global.fetch = fetchMock;

    await expect(
      fetchUploadThingFile("http://169.254.169.254/"),
    ).rejects.toThrow("UploadThing");
    expect(fetchMock).not.toHaveBeenCalled();

    await fetchUploadThingFile("https://utfs.io/f/abc");
    expect(fetchMock).toHaveBeenCalledWith(
      "https://utfs.io/f/abc",
      expect.objectContaining({ redirect: "error" }),
    );
  });
});
