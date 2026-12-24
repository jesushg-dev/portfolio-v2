import { config } from "dotenv";
import { readFileSync } from "node:fs";
config({ path: [".env.local", ".env"], quiet: true });
import { PrismaClient } from "@prisma/client";
import { portfolioSkills } from "../seed-portfolio-skills";

/** Simple Icons slugs that were removed from the CDN and now return 404. */
const REMOVED_ICONS = new Set(
  [
    "amazonaws",
    "cleanarchitecture",
    "csharp",
    "css3",
    "microservices",
    "microsoftazure",
    "microsoftsqlserver",
    "openai",
    "visualstudiocode",
    "windowsxp",
  ].map((slug) => `https://cdn.simpleicons.org/${slug}`),
);

const apply = process.argv.includes("--apply");
const prisma = new PrismaClient();

async function main() {
  const profile = JSON.parse(
    readFileSync(
      new URL("../data/portfolio-profile.json", import.meta.url),
      "utf8",
    ),
  ) as { username: string };
  const owner = await prisma.profile.findUnique({
    where: { username: profile.username },
    select: { userId: true },
  });
  if (!owner) throw new Error("The seeded portfolio owner does not exist.");

  const imageByTitle = new Map(
    portfolioSkills.map((skill) => [skill.title, skill.image]),
  );
  const broken = await prisma.skill.findMany({
    where: { userId: owner.userId, image: { in: [...REMOVED_ICONS] } },
    select: { id: true, title: true, image: true },
  });

  for (const skill of broken) {
    const image =
      imageByTitle.get(skill.title) ??
      (skill.image.endsWith("/openai")
        ? imageByTitle.get("OpenAI")
        : undefined);
    if (!image || REMOVED_ICONS.has(image)) {
      console.log(`No replacement for ${skill.title}: ${skill.image}`);
      continue;
    }
    if (apply) {
      await prisma.skill.update({ where: { id: skill.id }, data: { image } });
    }
    console.log(
      `${apply ? "Updated" : "Would update"} ${skill.title}: ${skill.image} -> ${image}`,
    );
  }
  console.log(
    `${broken.length} broken icons found.${apply ? "" : " Run again with --apply to save."}`,
  );
}

main()
  .catch((error: unknown) => {
    console.error("Skill icon repair failed.", error);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
