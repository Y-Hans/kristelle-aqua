import "dotenv/config";
import { db } from "../lib/db";
import { capacities, Role, free, Mode, Field } from "../lib/common";
import { hash } from "bcryptjs";
async function seed() {
  const email = process.env.OWNER_EMAIL || process.env.ADMIN_EMAIL;
  const password = process.env.OWNER_PASSWORD;
  if (email || password) {
    if (!email || !password || password.length < 12)
      throw Error(
        "Set both OWNER_EMAIL and an OWNER_PASSWORD of at least 12 characters.",
      );
    await db.user.upsert({
      where: { email },
      update: {},
      create: {
        email,
        name: "Raja Wadhwani",
        password: await hash(password, 12),
        role: Role.OWNER,
      },
    });
  } else {
    const existingOwner = await db.user.findFirst({
      where: { role: Role.OWNER, deletedAt: null },
      select: { email: true },
    });
    if (!existingOwner) {
      console.warn(
        "No OWNER account exists yet. Settings, plans, and categories will still be seeded. To create the first owner, run again with OWNER_EMAIL and OWNER_PASSWORD (12+ chars) set.",
      );
    }
  }
  await db.settings.upsert({ where: { id: 1 }, update: {}, create: {} });
  await db.plan.createMany({
    skipDuplicates: true,
    data: [
      { id: free, name: "Free first year", price: 0, free: 4, outer: 0 },
      { id: "basic", name: "Basic · Purifier", price: 1200 },
      { id: "basic-ro", name: "Basic · RO", price: 1500 },
      { id: "standard", name: "Standard", price: 2500, inner: 1 },
      { id: "full", name: "Full Care", price: 3500, inner: 1, warranty: true },
      ...capacities.flatMap((c, i) =>
        ["External Filter", "Full Plant Service"].map((s, j) => ({
          id: "industrial-" + i + j,
          name: c + " LPH · " + s,
        })),
      ),
    ],
  });
  const categories = [
    "Domestic RO",
    "Industrial RO",
    "Water Softener",
    "Rain Water Storage",
    "Kitchen Chimney",
    "Geyser",
    "Other",
  ];
  await db.category.createMany({
    skipDuplicates: true,
    data: categories.map((name, i) => ({ name, quoteOnly: i >= 2 && i <= 5 })),
  });
  if (
    process.argv.includes("--demo") &&
    process.env.NODE_ENV !== "production"
  ) {
    const f = (name: string, value: string, unit = "") => ({
      id: crypto.randomUUID(),
      name,
      value,
      unit,
      type: value === "TFC" ? Field.TEXT : Field.NUMBER,
      visible: true,
      options: "",
    });
    const names = [
      "Demo Domestic RO Purifier A",
      "Demo Domestic RO Purifier B",
      "Demo Industrial RO 50 LPH",
      "Demo Water Softener",
    ];
    const fields = [
      [f("Filter stages", "6"), f("Storage", "7", "L")],
      [f("Filter stages", "7"), f("Storage", "8", "L")],
      [f("Flow rate", "50", "L/hr"), f("Membrane", "TFC")],
      [f("Capacity", "", "L")],
    ];
    await db.product.createMany({
      skipDuplicates: true,
      data: names.map((name, i) => ({
        name,
        slug: name.toLowerCase().replaceAll(" ", "-"),
        category: categories[[0, 0, 1, 2][i]],
        description: [
          "Six-stage filtration for your kitchen.",
          "A seven-stage purifier with extra storage.",
          "A 50 litre per hour system for commercial spaces.",
          "Ask about softening hard water in your home.",
        ][i],
        images: [
          ["/home.webp", "/purifier.webp", "/plant.webp", "/softener.webp"][i],
        ],
        mode: i ? Mode.CALL_FOR_QUOTE : Mode.FIXED_PRICE,
        price: i ? null : 10000,
        fields: fields[i],
        isDemo: true,
      })),
    });
  }
}
seed().finally(() => db.$disconnect());
