import { Pillar } from "@prisma/client";
import { z } from "zod";

const email = z.string().trim().email().max(254).transform((value) => value.toLowerCase());
const imageUrl = z.string().max(2048).refine((value) => {
  if (value.startsWith("/uploads/")) return !value.includes("..") && !value.includes("\\");
  try {
    const protocol = new URL(value).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}, "Enter a valid HTTP(S) image URL.");

export const memberRegistrationSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email,
  password: z.string().min(12).max(72).refine(
    (value) => new TextEncoder().encode(value).length <= 72,
    "Password must be no more than 72 bytes.",
  ),
});

export const newsletterSchema = z.object({
  email,
  consent: z.literal(true, { error: "Please confirm newsletter consent." }),
});

export const storySchema = z.object({
  fullName: z.string().trim().min(2).max(100),
  email,
  title: z.string().trim().min(5).max(160),
  category: z.nativeEnum(Pillar),
  description: z.string().trim().min(80).max(10_000),
  consent: z.literal(true, { error: "Consent is required to submit a story." }),
  imageUrl: imageUrl.optional().or(z.literal("")),
});

export const articleSchema = z.object({
  title: z.string().trim().min(5).max(180),
  slug: z.string().trim().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(20).max(320),
  content: z.string().trim().min(80).max(100_000),
  imageUrl: imageUrl.optional().or(z.literal("")),
  categoryId: z.string().min(1),
  tagNames: z.array(z.string().trim().min(1).max(40).regex(/^[a-zA-Z0-9][a-zA-Z0-9 -]*$/)).max(12).default([]),
  status: z.enum(["DRAFT", "PUBLISHED"]),
  featured: z.boolean().default(false),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  slug: z.string().trim().min(2).max(80).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().max(300).optional(),
  pillar: z.nativeEnum(Pillar),
});

export const tagSchema = z.object({
  name: z.string().trim().min(2).max(40),
  slug: z.string().trim().min(2).max(60).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
});

export const mediaSchema = z.object({
  title: z.string().trim().min(5).max(180),
  slug: z.string().trim().min(3).max(180).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/),
  description: z.string().trim().min(20).max(320),
  mediaType: z.enum(["PODCAST", "VIDEO"]),
  mediaUrl: z.string().max(2048).refine((value) => {
    try {
      const protocol = new URL(value).protocol;
      return protocol === "https:" || protocol === "http:";
    } catch {
      return false;
    }
  }, "Enter a valid HTTP(S) media URL."),
  imageUrl: imageUrl.optional().or(z.literal("")),
  status: z.enum(["DRAFT", "PUBLISHED"]),
});
