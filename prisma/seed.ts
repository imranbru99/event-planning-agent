import { loadEnvFile } from "../src/lib/load-env";

loadEnvFile();

function day(iso: string) {
  return new Date(`${iso}T12:00:00.000Z`);
}

async function main() {
  const bcrypt = (await import("bcryptjs")).default;
  const { prisma } = await import("../src/lib/prisma");
  const { PERMISSIONS, STAFF_DENIED } = await import("../src/lib/constants");
  const { assertBudgetMath, budgetSnapshot } = await import("../src/lib/budget");
  const { enqueueJob, processPendingJobs } = await import("../src/lib/jobs");

  assertBudgetMath();

  await prisma.job.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.task.deleteMany();
  await prisma.vendorQuote.deleteMany();
  await prisma.event.deleteMany();
  await prisma.vendor.deleteMany();
  await prisma.contactMessage.deleteMany();
  await prisma.blogPost.deleteMany();
  await prisma.mediaAsset.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.pricingPlan.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.rolePermission.deleteMany();
  await prisma.user.deleteMany();
  await prisma.permission.deleteMany();
  await prisma.role.deleteMany();

  const permissions = [];
  for (const item of PERMISSIONS) {
    permissions.push(await prisma.permission.create({ data: item }));
  }
  const byKey = Object.fromEntries(permissions.map((permission) => [permission.key, permission]));

  const adminRole = await prisma.role.create({
    data: {
      key: "ADMIN",
      name: "Administrator",
      description: "Holds the studio, including roles and the right to delete an account.",
    },
  });
  const staffRole = await prisma.role.create({
    data: {
      key: "STAFF",
      name: "Staff",
      description: "Runs the desk and the back office, and cannot edit roles or delete users.",
    },
  });
  const userRole = await prisma.role.create({
    data: {
      key: "USER",
      name: "Planner",
      description: "Keeps their own events, vendors, quotes, and tasks.",
    },
  });

  await prisma.rolePermission.createMany({
    data: permissions.map((permission) => ({ roleId: adminRole.id, permissionId: permission.id })),
  });
  await prisma.rolePermission.createMany({
    data: permissions
      .filter((permission) => !STAFF_DENIED.includes(permission.key))
      .map((permission) => ({ roleId: staffRole.id, permissionId: permission.id })),
  });

  const password = (value: string) => bcrypt.hash(value, 10);
  const leila = await prisma.user.create({
    data: {
      name: "Leila Rahman",
      email: "admin@hostwork.test",
      passwordHash: await password("Admin12345!"),
      roleId: adminRole.id,
      title: "Studio director",
      timezone: "Asia/Dhaka",
      theme: "blush",
    },
  });
  await prisma.user.create({
    data: {
      name: "Owen Blake",
      email: "staff@hostwork.test",
      passwordHash: await password("Staff12345!"),
      roleId: staffRole.id,
      title: "Studio producer",
      timezone: "Europe/London",
      theme: "blush",
    },
  });
  const mira = await prisma.user.create({
    data: {
      name: "Mira Chen",
      email: "user@hostwork.test",
      passwordHash: await password("User12345!"),
      roleId: userRole.id,
      title: "Lead planner",
      timezone: "America/New_York",
      theme: "blush",
    },
  });

  await prisma.setting.createMany({
    data: [
      { key: "budgetWatchEnabled", value: "true" },
      { key: "orgName", value: "Hostwork" },
      { key: "supportEmail", value: "hello@hostwork.test" },
      { key: "cityDefault", value: "Hudson" },
    ],
  });

  const harbor = await prisma.vendor.create({
    data: {
      name: "Harbor Hall",
      category: "venue",
      contactName: "Adele Frost",
      email: "adele@harborhall.test",
      phone: "555-0148",
      city: "Hudson",
      notes: "Garden hour included. Rain plan is the library.",
      createdById: mira.id,
    },
  });
  const marlowe = await prisma.vendor.create({
    data: {
      name: "Marlowe Catering",
      category: "catering",
      contactName: "Jonah Adeyemi",
      email: "jonah@marlowe.test",
      phone: "555-0172",
      city: "Hudson",
      notes: "Seated dinner. Final count due eight days prior.",
      createdById: mira.id,
    },
  });
  const quartet = await prisma.vendor.create({
    data: {
      name: "North Quartet",
      category: "music",
      contactName: "Sofia Berg",
      email: "sofia@northquartet.test",
      phone: "555-0190",
      city: "Albany",
      notes: "Ceremony and dinner strings. Travel is inside the fee.",
      createdById: mira.id,
    },
  });
  const orchard = await prisma.vendor.create({
    data: {
      name: "Linden Orchard",
      category: "venue",
      contactName: "Helen Cho",
      email: "helen@lindenorchard.test",
      phone: "555-0114",
      city: "Rhinebeck",
      notes: "Lawn until dusk. Chairs are rented separately.",
      createdById: mira.id,
    },
  });
  const table = await prisma.vendor.create({
    data: {
      name: "Green Table",
      category: "catering",
      contactName: "Marcus Adeyemi",
      email: "marcus@greentable.test",
      phone: "555-0166",
      city: "Rhinebeck",
      notes: "Family-style lunch. Dietary notes collected by the planner.",
      createdById: mira.id,
    },
  });
  const lantern = await prisma.vendor.create({
    data: {
      name: "Brass Lantern",
      category: "music",
      contactName: "Priya Shah",
      email: "priya@brasslantern.test",
      phone: "555-0133",
      city: "Kingston",
      notes: "The trio date was declined. An acoustic hour is still open.",
      createdById: mira.id,
    },
  });

  const ashford = await prisma.event.create({
    data: {
      name: "Ashford rehearsal dinner",
      date: day("2026-04-18"),
      budgetCents: 800000,
      status: "confirmed",
      city: "Hudson",
      guestCount: 64,
      brief: "A seated dinner the night before the Ashford wedding. The hall and the kitchen are booked. Music is still a request.",
      ownerId: mira.id,
    },
  });
  const linden = await prisma.event.create({
    data: {
      name: "Linden garden lunch",
      date: day("2026-06-06"),
      budgetCents: 1200000,
      status: "planning",
      city: "Rhinebeck",
      guestCount: 40,
      brief: "A family lunch on the orchard lawn. The venue and the kitchen fit the budget. A smaller music quote is still requested.",
      ownerId: mira.id,
    },
  });

  await prisma.vendorQuote.createMany({
    data: [
      { eventId: ashford.id, vendorId: harbor.id, amountCents: 520000, status: "booked", service: "Reception hall and garden hour", notes: "Includes the library if it rains." },
      { eventId: ashford.id, vendorId: marlowe.id, amountCents: 410000, status: "booked", service: "Seated dinner for 64", notes: "Menu locked after the tasting." },
      { eventId: ashford.id, vendorId: quartet.id, amountCents: 180000, status: "requested", service: "Ceremony and dinner strings", notes: "Waiting on the remainder." },
      { eventId: linden.id, vendorId: orchard.id, amountCents: 350000, status: "booked", service: "Orchard lawn until dusk", notes: "Chairs are a separate rental." },
      { eventId: linden.id, vendorId: table.id, amountCents: 280000, status: "booked", service: "Family-style lunch", notes: "Service ends at four." },
      { eventId: linden.id, vendorId: lantern.id, amountCents: 90000, status: "declined", service: "Trio for the lawn", notes: "The date was already held." },
      { eventId: linden.id, vendorId: lantern.id, amountCents: 90000, status: "requested", service: "Acoustic hour after lunch", notes: "Fits the remainder." },
    ],
  });

  await prisma.task.createMany({
    data: [
      { eventId: ashford.id, title: "Send the final count to Marlowe", dueOn: day("2026-04-10"), status: "doing", notes: "Eight days before the dinner.", assigneeId: mira.id },
      { eventId: ashford.id, title: "Print the place cards", dueOn: day("2026-04-16"), status: "open", notes: "Wine ink on blush card.", assigneeId: mira.id },
      { eventId: linden.id, title: "Walk the lawn with the orchard", dueOn: day("2026-05-20"), status: "open", notes: "Confirm the rain tent.", assigneeId: mira.id },
      { eventId: linden.id, title: "Collect dietary notes", dueOn: day("2026-05-28"), status: "done", notes: "Sent to Green Table.", assigneeId: mira.id },
    ],
  });

  const events = await prisma.event.findMany({ include: { quotes: true } });
  const snaps = events.map((event) => ({ name: event.name, ...budgetSnapshot(event.budgetCents, event.quotes) }));
  const over = snaps.filter((snap) => snap.over);
  const within = snaps.filter((snap) => !snap.over);
  if (over.length !== 1 || within.length !== 1) {
    throw new Error("Seed must leave one event over budget and one event within budget.");
  }
  if (over[0]?.name !== "Ashford rehearsal dinner" || over[0].bookedCents !== 930000) {
    throw new Error("Ashford booked quotes should total 930000 cents.");
  }
  if (within[0]?.name !== "Linden garden lunch" || within[0].bookedCents !== 630000) {
    throw new Error("Linden booked quotes should total 630000 cents.");
  }

  const staffPerms = await prisma.rolePermission.findMany({
    where: { roleId: staffRole.id },
    include: { permission: true },
  });
  if (staffPerms.some((row) => row.permission.key === "users.delete" || row.permission.key === "roles.manage")) {
    throw new Error("Staff must not receive user deletion or role editing.");
  }
  if (!byKey["users.delete"] || !byKey["roles.manage"]) {
    throw new Error("Administrator permissions are missing.");
  }

  await prisma.pricingPlan.createMany({
    data: [
      {
        name: "Host",
        slug: "host",
        priceCents: 0,
        interval: "month",
        description: "For one planner keeping a handful of evenings on their own desk.",
        features: JSON.stringify(["Own events and tasks", "Vendor directory", "Budget ledger in cents", "Coordinator warnings"]),
        sortOrder: 0,
        active: true,
      },
      {
        name: "Atelier",
        slug: "atelier",
        priceCents: 4800,
        interval: "month",
        description: "For a small studio that needs staff on the desk without handing over roles.",
        features: JSON.stringify(["Shared event board", "Staff back office", "CSV export", "Audit log", "Budget watch flag"]),
        highlighted: true,
        sortOrder: 1,
        active: true,
      },
      {
        name: "House",
        slug: "house",
        priceCents: 9600,
        interval: "month",
        description: "For a studio that wants named administrators, custom roles, and the library.",
        features: JSON.stringify(["Custom roles", "Permission matrix", "Journal and inbox", "Queued budget checks", "Media library"]),
        sortOrder: 2,
        active: true,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        quote: "The hall and the kitchen were already booked when the quartet quote arrived. Hostwork told me the remainder was gone before I replied.",
        author: "Helen Cho",
        role: "Lead planner",
        company: "Orchard & Co",
      },
      {
        quote: "I can see booked cents beside the budget without opening a spreadsheet. Declined music stays on the page and off the sum.",
        author: "Marcus Adeyemi",
        role: "Catering director",
        company: "Green Table",
      },
      {
        quote: "Staff can run the evening board. They cannot rewrite roles, and that split is the part I trust.",
        author: "Sofia Berg",
        role: "Studio owner",
        company: "Northline Events",
      },
    ],
  });

  await prisma.blogPost.create({
    data: {
      slug: "booked-cents-are-the-budget",
      title: "Booked cents are the budget",
      excerpt: "A requested quote can warn you. Only a booked quote spends the evening.",
      published: true,
      publishedAt: new Date("2026-03-02T12:00:00.000Z"),
      authorId: leila.id,
      content: `Hostwork stores every amount as whole cents. A hall at five thousand two hundred dollars is 520000 cents. The event budget is the same kind of number, so the comparison never depends on a rounded dollar.

The sum uses quotes whose status is booked. A requested quartet stays visible, and the coordinator can still warn when that fee is larger than the money left. A declined quote is kept for the record and left out of the sum.

The warning is a sentence, not a lock. You can save the quote anyway. The ledger then shows how far the booked total sits past the budget.`,
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "what-the-budget-check-reads",
      title: "What the budget check reads",
      excerpt: "BUDGET_CHECK walks every event when the watch is on, and it stays quiet when the flag is off.",
      published: true,
      publishedAt: new Date("2026-03-18T12:00:00.000Z"),
      authorId: leila.id,
      content: `The job is named BUDGET_CHECK. It reads the setting budgetWatchEnabled before it touches an event. When the value is true, the handler adds booked quotes and compares that total with budgetCents.

An event that is over budget gets a notice for its planner. An event inside the budget is counted and left alone. The job result records how many evenings were scanned, how many were over, and how many were within.

Turn the flag off from settings and the same job finishes without comparing numbers. The desk still shows the live booked sum, because the total is computed from the quotes and not stored as a second copy.`,
    },
  });
  await prisma.blogPost.create({
    data: {
      slug: "staff-and-the-locked-keys",
      title: "Staff and the locked keys",
      excerpt: "A draft on the two permissions a producer never receives.",
      published: false,
      authorId: leila.id,
      content: `Staff can update a person's name and title, open the audit log, and run the budget check. Two keys stay with an administrator: roles.manage and users.delete.

A producer who creates an account creates a planner. They cannot move that person onto staff or administrator, and they cannot remove the account. The role page itself is read-only for staff.`,
    },
  });

  await prisma.contactMessage.create({
    data: {
      name: "Helen Cho",
      email: "helen@lindenorchard.test",
      company: "Linden Orchard",
      topic: "booking",
      message: "We host a June lunch on the lawn and want the budget watch on before the music quote is booked. Can the studio walk us through the desk?",
      status: "new",
    },
  });

  await prisma.notification.create({
    data: {
      userId: mira.id,
      title: "Your desk is set",
      body: "Ashford rehearsal dinner and Linden garden lunch are on your desk. The budget watch is on.",
      href: "/desk",
    },
  });

  const job = await enqueueJob("BUDGET_CHECK", { requestedBy: leila.id }, leila.id);
  const summary = await processPendingJobs();
  const run = summary.jobs.find((item) => item.id === job.id);
  if (!run || run.status !== "completed" || !run.detail.includes("1 over budget. 1 within budget.")) {
    throw new Error(`BUDGET_CHECK did not report one over and one within. Saw: ${run?.detail || "no job"}`);
  }

  const notice = await prisma.notification.findFirst({
    where: { userId: mira.id, title: { contains: "Ashford rehearsal dinner" } },
  });
  if (!notice) throw new Error("The over-budget event should notify its planner.");

  console.log("Seeded Hostwork.");
  console.log("admin@hostwork.test / Admin12345!");
  console.log("staff@hostwork.test / Staff12345!");
  console.log("user@hostwork.test / User12345!");
  console.log(run.detail);

  await prisma.$disconnect();
}

main().catch(async (error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  const { prisma } = await import("../src/lib/prisma");
  await prisma.$disconnect();
  process.exit(1);
});
