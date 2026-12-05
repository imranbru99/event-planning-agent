"use server";

import { randomUUID } from "node:crypto";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { requirePerm, requireUser } from "@/lib/session";
import { hasPerm } from "@/lib/access";
import { go, rethrow } from "@/lib/redirects";
import { writeAudit } from "@/lib/audit";
import { actionError, AppError } from "@/lib/errors";
import { removeUpload, saveUpload } from "@/lib/uploads";
import { CONTACT_STATUSES, CONTACT_TOPICS } from "@/lib/constants";
import {
  checked,
  oneOf,
  optionalText,
  parseCents,
  parseEmail,
  requireText,
  slugify,
  text,
} from "@/lib/validators";

const ALLOWED_MIME = new Set(["image/png", "image/jpeg", "image/webp", "image/gif", "application/pdf"]);

export async function sendContact(formData: FormData) {
  const name = requireText(text(formData.get("name")), "Name", 2, 80);
  const email = parseEmail(text(formData.get("email")));
  const company = optionalText(text(formData.get("company")), "Studio", 80);
  const topic = oneOf(text(formData.get("topic")) || "booking", CONTACT_TOPICS, "topic");
  const message = requireText(text(formData.get("message")), "Message", 12, 4000);
  if (!name.ok) go("/contact", "error", name.error);
  if (!email.ok) go("/contact", "error", email.error);
  if (!company.ok) go("/contact", "error", company.error);
  if (!topic.ok) go("/contact", "error", topic.error);
  if (!message.ok) go("/contact", "error", message.error);
  await prisma.contactMessage.create({
    data: {
      name: name.value,
      email: email.value,
      company: company.value,
      topic: topic.value,
      message: message.value,
    },
  });
  const reader = await prisma.user.findFirst({
    where: { role: { permissions: { some: { permission: { key: "messages.read" } } } } },
    orderBy: { createdAt: "asc" },
  });
  if (reader) {
    await prisma.notification.create({
      data: {
        userId: reader.id,
        title: "New studio note",
        body: `${name.value} wrote about ${topic.value}.`,
        href: "/admin/contacts",
      },
    });
  }
  go("/contact", "notice", "The note is with the studio. We read every message.");
}

export async function updateContact(formData: FormData) {
  const user = await requirePerm("messages.read");
  const id = text(formData.get("id"));
  const status = oneOf(text(formData.get("status")), CONTACT_STATUSES, "status");
  if (!status.ok) go("/admin/contacts", "error", status.error);
  await prisma.contactMessage.update({
    where: { id },
    data: { status: status.value, assigneeId: user.id },
  });
  await writeAudit({ userId: user.id, action: "contact.update", entityType: "ContactMessage", entityId: id, meta: { status: status.value } });
  go("/admin/contacts", "notice", "Message updated.");
}

export async function deleteContact(formData: FormData) {
  const user = await requirePerm("messages.read");
  const id = text(formData.get("id"));
  await prisma.contactMessage.delete({ where: { id } }).catch(() => undefined);
  await writeAudit({ userId: user.id, action: "contact.delete", entityType: "ContactMessage", entityId: id });
  go("/admin/contacts", "notice", "Message removed.");
}

export async function savePost(formData: FormData) {
  const user = await requirePerm("blog.manage");
  const id = text(formData.get("id"));
  const fallback = id ? `/admin/blog/${id}` : "/admin/blog/new";
  const title = requireText(text(formData.get("title")), "Title", 4, 140);
  const excerpt = requireText(text(formData.get("excerpt")), "Excerpt", 12, 240);
  const content = requireText(text(formData.get("content")), "Body", 40, 20000);
  const published = checked(formData.get("published"));
  if (!title.ok) go(fallback, "error", title.error);
  if (!excerpt.ok) go(fallback, "error", excerpt.error);
  if (!content.ok) go(fallback, "error", content.error);
  const slugInput = text(formData.get("slug"));
  const slug = slugify(slugInput || title.value);
  try {
    if (id) {
      const current = await prisma.blogPost.findUnique({ where: { id } });
      if (!current) go(fallback, "error", "That post is gone.");
      await prisma.blogPost.update({
        where: { id },
        data: {
          title: title.value,
          slug,
          excerpt: excerpt.value,
          content: content.value,
          published,
          publishedAt: published ? current.publishedAt ?? new Date() : null,
        },
      });
      await writeAudit({ userId: user.id, action: "blog.update", entityType: "BlogPost", entityId: id });
      go(`/admin/blog/${id}`, "notice", "Journal entry saved.");
    }
    const created = await prisma.blogPost.create({
      data: {
        title: title.value,
        slug,
        excerpt: excerpt.value,
        content: content.value,
        published,
        publishedAt: published ? new Date() : null,
        authorId: user.id,
      },
    });
    await writeAudit({ userId: user.id, action: "blog.create", entityType: "BlogPost", entityId: created.id });
    go(`/admin/blog/${created.id}`, "notice", "Journal entry created.");
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The journal entry could not be saved."));
  }
}

export async function deletePost(formData: FormData) {
  const user = await requirePerm("blog.manage");
  const id = text(formData.get("id"));
  await prisma.blogPost.delete({ where: { id } }).catch(() => undefined);
  await writeAudit({ userId: user.id, action: "blog.delete", entityType: "BlogPost", entityId: id });
  go("/admin/blog", "notice", "Journal entry removed.");
}

export async function saveTestimonial(formData: FormData) {
  const user = await requirePerm("content.manage");
  const id = text(formData.get("id"));
  const quote = requireText(text(formData.get("quote")), "Quote", 12, 500);
  const author = requireText(text(formData.get("author")), "Author", 2, 80);
  const role = requireText(text(formData.get("role")), "Role", 2, 80);
  const company = requireText(text(formData.get("company")), "Company", 2, 80);
  const published = checked(formData.get("published"));
  if (!quote.ok) go("/admin/testimonials", "error", quote.error);
  if (!author.ok) go("/admin/testimonials", "error", author.error);
  if (!role.ok) go("/admin/testimonials", "error", role.error);
  if (!company.ok) go("/admin/testimonials", "error", company.error);
  const data = { quote: quote.value, author: author.value, role: role.value, company: company.value, published };
  if (id) {
    await prisma.testimonial.update({ where: { id }, data });
    await writeAudit({ userId: user.id, action: "testimonial.update", entityType: "Testimonial", entityId: id });
  } else {
    const created = await prisma.testimonial.create({ data });
    await writeAudit({ userId: user.id, action: "testimonial.create", entityType: "Testimonial", entityId: created.id });
  }
  go("/admin/testimonials", "notice", "Testimonial saved.");
}

export async function deleteTestimonial(formData: FormData) {
  const user = await requirePerm("content.manage");
  const id = text(formData.get("id"));
  await prisma.testimonial.delete({ where: { id } }).catch(() => undefined);
  await writeAudit({ userId: user.id, action: "testimonial.delete", entityType: "Testimonial", entityId: id });
  go("/admin/testimonials", "notice", "Testimonial removed.");
}

export async function savePlan(formData: FormData) {
  const user = await requirePerm("content.manage");
  const id = text(formData.get("id"));
  const fallback = "/admin/pricing";
  const name = requireText(text(formData.get("name")), "Plan name", 2, 40);
  const description = requireText(text(formData.get("description")), "Description", 12, 240);
  const price = parseCents(text(formData.get("price")), "Price", true);
  const interval = text(formData.get("interval")) === "year" ? "year" : "month";
  const features = text(formData.get("features"))
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  const highlighted = checked(formData.get("highlighted"));
  const active = checked(formData.get("active"));
  const sort = Number(text(formData.get("sortOrder")) || "0");
  if (!name.ok) go(fallback, "error", name.error);
  if (!description.ok) go(fallback, "error", description.error);
  if (!price.ok) go(fallback, "error", price.error);
  if (!features.length) go(fallback, "error", "Add at least one feature line.");
  const data = {
    name: name.value,
    description: description.value,
    priceCents: price.value,
    interval,
    features: JSON.stringify(features),
    highlighted,
    active,
    sortOrder: Number.isFinite(sort) ? sort : 0,
  };
  try {
    if (id) {
      await prisma.pricingPlan.update({ where: { id }, data });
      await writeAudit({ userId: user.id, action: "plan.update", entityType: "PricingPlan", entityId: id });
    } else {
      const created = await prisma.pricingPlan.create({
        data: { ...data, slug: slugify(name.value) },
      });
      await writeAudit({ userId: user.id, action: "plan.create", entityType: "PricingPlan", entityId: created.id });
    }
  } catch (error) {
    rethrow(error);
    go(fallback, "error", actionError(error, "The plan could not be saved."));
  }
  go(fallback, "notice", "Plan saved. Hostwork still does not collect payment.");
}

export async function deletePlan(formData: FormData) {
  const user = await requirePerm("content.manage");
  const id = text(formData.get("id"));
  const count = await prisma.pricingPlan.count();
  if (count <= 1) go("/admin/pricing", "error", "Keep at least one published plan shape.");
  await prisma.pricingPlan.delete({ where: { id } }).catch(() => undefined);
  await writeAudit({ userId: user.id, action: "plan.delete", entityType: "PricingPlan", entityId: id });
  go("/admin/pricing", "notice", "Plan removed.");
}

export async function uploadMedia(formData: FormData) {
  const user = await requirePerm("media.manage");
  const file = formData.get("file");
  const alt = requireText(text(formData.get("alt")), "Alt text", 2, 160);
  if (!alt.ok) go("/admin/media", "error", alt.error);
  if (!(file instanceof File) || file.size === 0) go("/admin/media", "error", "Choose a file.");
  if (!ALLOWED_MIME.has(file.type)) go("/admin/media", "error", "Upload a PNG, JPEG, WEBP, GIF, or PDF.");
  if (file.size > 2_000_000) go("/admin/media", "error", "Keep files under 2 MB.");
  const clean = path.basename(file.name).replace(/[^a-zA-Z0-9._-]/g, "").slice(0, 80) || "file";
  const storedName = `${randomUUID()}-${clean}`;
  const bytes = Buffer.from(await file.arrayBuffer());
  await saveUpload(storedName, bytes);
  const asset = await prisma.mediaAsset.create({
    data: {
      filename: clean,
      storedName,
      mimeType: file.type,
      sizeBytes: file.size,
      alt: alt.value,
      uploadedById: user.id,
    },
  });
  await writeAudit({ userId: user.id, action: "media.upload", entityType: "MediaAsset", entityId: asset.id, meta: { filename: clean } });
  go("/admin/media", "notice", "File stored in the library.");
}

export async function deleteMedia(formData: FormData) {
  const user = await requirePerm("media.manage");
  const id = text(formData.get("id"));
  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) go("/admin/media", "error", "That file is gone.");
  await removeUpload(asset.storedName);
  await prisma.mediaAsset.delete({ where: { id } });
  await writeAudit({ userId: user.id, action: "media.delete", entityType: "MediaAsset", entityId: id });
  go("/admin/media", "notice", "File removed.");
}

export async function requireContent() {
  const user = await requireUser();
  if (!hasPerm(user, "content.manage")) throw new AppError("You cannot edit this content.");
  return user;
}
