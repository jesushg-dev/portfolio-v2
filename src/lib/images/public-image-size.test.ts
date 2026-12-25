import { readdirSync } from "node:fs";
import path from "node:path";

import sizes from "./public-image-sizes.json";
import { getPublicImageSize } from "./public-image-size";

const PUBLIC_DIR = path.resolve("public");
const FOLDERS = ["images", "previews", "projects"];

describe("public image sizes", () => {
  it("lists every image (run `npm run update:image-sizes` after adding one)", () => {
    const files = FOLDERS.flatMap((folder) =>
      readdirSync(path.join(PUBLIC_DIR, folder), { recursive: true })
        .map((entry) => String(entry).replaceAll("\\", "/"))
        .filter((entry) => /\.(jpe?g|png|webp)$/i.test(entry))
        .map((entry) => `/${folder}/${entry}`),
    );

    expect(Object.keys(sizes).sort()).toEqual(files.sort());
  });

  it("returns null for images outside the project", () => {
    expect(getPublicImageSize("https://cdn.example/a.png")).toBeNull();
    expect(getPublicImageSize("/projects/portfolio.jpg")).toEqual({
      width: expect.any(Number) as number,
      height: expect.any(Number) as number,
    });
  });
});
