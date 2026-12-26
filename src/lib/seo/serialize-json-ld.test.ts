import { serializeJsonLd } from "./serialize-json-ld";

describe("serializeJsonLd", () => {
  it("keeps tenant text from closing the script tag", () => {
    const data = { name: "</script><script>alert(1)</script><!--" };
    const json = serializeJsonLd(data);

    expect(json).not.toContain("<");
    expect(JSON.parse(json)).toEqual(data);
  });
});
