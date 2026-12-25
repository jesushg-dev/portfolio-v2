import { resolveSocialImage } from "./social-image";

describe("resolveSocialImage", () => {
  it("asks Cloudinary for a card-sized image", () => {
    expect(
      resolveSocialImage(
        "https://res.cloudinary.com/demo/image/upload/v1/pages/home.png",
      ),
    ).toEqual({
      url: "https://res.cloudinary.com/demo/image/upload/c_fill,g_north,w_1200,h_630,f_jpg,q_auto/v1/pages/home.png",
      width: 1200,
      height: 630,
    });
  });

  it("makes public images absolute and declares their size", () => {
    expect(resolveSocialImage("/projects/portfolio.jpg")).toEqual({
      url: "https://www.jesushg.com/projects/portfolio.jpg",
      width: expect.any(Number) as number,
      height: expect.any(Number) as number,
    });
  });

  it("keeps other hosts as they are", () => {
    expect(resolveSocialImage("https://cdn.example/a.png")).toEqual({
      url: "https://cdn.example/a.png",
    });
  });
});
