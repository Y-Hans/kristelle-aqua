import "dotenv/config";
import { db } from "../lib/db";
import {
  buildFields,
  catalogCategories,
  catalogProducts,
} from "./products-data";

async function run() {
  for (const c of catalogCategories) {
    await db.category.upsert({
      where: { name: c.name },
      update: { quoteOnly: c.quoteOnly },
      create: c,
    });
  }

  for (const item of catalogProducts) {
    const data = {
      name: item.name,
      category: item.category,
      description: item.description,
      images: item.images,
      mode: item.mode,
      price: item.price,
      fields: buildFields(item),
      isDemo: false,
      deletedAt: null,
    };
    await db.product.upsert({
      where: { slug: item.slug },
      update: data,
      create: { slug: item.slug, ...data },
    });
  }

  console.log(
    `Imported ${catalogProducts.length} products across ${catalogCategories.length} categories.`,
  );
}

run()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => db.$disconnect());
