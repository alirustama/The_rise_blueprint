import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  const name = process.env.ADMIN_NAME?.trim() || "Site Administrator";

  if (!email || !password || password.length < 12) {
    throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD (at least 12 characters) before seeding.");
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const admin = await prisma.user.upsert({
    where: { email },
    create: { email, name, passwordHash, role: "ADMIN" },
    update: { name, role: "ADMIN" },
  });

  const categories = [
    { name: "Individual Rise", slug: "individual-rise", pillar: "INDIVIDUAL", description: "Learning, wellbeing, work, leadership, and personal growth." },
    { name: "Community Rise", slug: "community-rise", pillar: "COMMUNITY", description: "Inclusive development, community leadership, and local initiatives." },
    { name: "Nation Rise", slug: "nation-rise", pillar: "NATION", description: "Innovation, civic responsibility, and India's progress." },
    { name: "Research & Insights", slug: "research-insights", pillar: "RESEARCH", description: "Research, reports, and knowledge summaries." },
    { name: "Learning Hub", slug: "learning-hub", pillar: "LEARNING", description: "Practical learning resources and explainers." },
  ];

  const createdCategories = {};
  for (const category of categories) {
    createdCategories[category.pillar] = await prisma.category.upsert({
      where: { slug: category.slug },
      create: category,
      update: { name: category.name, pillar: category.pillar, description: category.description },
    });
  }

  const demonstrations = [
    {
      title: "[DEMO] Individual Rise: A practice for lifelong learning",
      slug: "demo-individual-lifelong-learning",
      description: "Demonstration content: a simple framework for turning curiosity into a steady learning habit.",
      category: "INDIVIDUAL",
      content: "DEMONSTRATION CONTENT — Replace this sample with an editorially reviewed article before launch.\n\nLearning can begin with a small, repeatable practice: choose one question, spend a focused interval exploring it, and record what changed in your understanding. This sample is illustrative and does not make claims about measured outcomes.\n\nReaders can adapt the practice to a subject they care about, revisit their notes, and share useful discoveries with others. Editorial teams should verify any sources or factual claims before publication.",
    },
    {
      title: "[DEMO] Community Rise: Start by listening locally",
      slug: "demo-community-listening-locally",
      description: "Demonstration content: questions to consider when learning from a community initiative.",
      category: "COMMUNITY",
      content: "DEMONSTRATION CONTENT — Replace this sample with a verified community story before launch.\n\nA thoughtful community initiative begins by understanding how people describe their own needs, strengths, and hopes. This demonstration offers a reflection prompt, not a report of a real project or an evidence-based result.\n\nBefore sharing a real-world account, confirm the facts with participants, obtain consent, and include the context needed for readers to understand the work.",
    },
    {
      title: "[DEMO] Nation Rise: Make room for better questions",
      slug: "demo-nation-better-questions",
      description: "Demonstration content: a prompt for examining the questions behind public progress.",
      category: "NATION",
      content: "DEMONSTRATION CONTENT — Replace this sample with a researched and sourced article before launch.\n\nPublic progress involves complex choices. A useful starting point is to state the question clearly, identify whose experiences matter, and distinguish established evidence from assumptions. This sample does not make a policy recommendation or cite research.\n\nAny future article should link to primary sources, explain limitations, and represent affected communities responsibly.",
    },
  ];

  for (const article of demonstrations) {
    await prisma.article.upsert({
      where: { slug: article.slug },
      create: {
        title: article.title,
        slug: article.slug,
        description: article.description,
        content: article.content,
        status: "PUBLISHED",
        featured: article.category === "INDIVIDUAL",
        publishedAt: new Date(),
        readingTime: Math.max(1, Math.ceil(article.content.split(/\s+/).length / 220)),
        categoryId: createdCategories[article.category].id,
        authorId: admin.id,
      },
      update: {
        title: article.title,
        description: article.description,
        content: article.content,
        categoryId: createdCategories[article.category].id,
      },
    });
  }

  console.log("Seed complete. Admin account and clearly labeled demonstration articles are ready.");
}

main()
  .catch((error) => {
    console.error("Database seed failed:", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
