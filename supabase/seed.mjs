// Seed kulmiyeShop's `products` table from the public DummyJSON catalog.
//
// Usage:
//   SUPABASE_URL=https://xxxx.supabase.co \
//   SUPABASE_SERVICE_ROLE_KEY=eyJ... \
//   node supabase/seed.mjs
//
// The service-role key is required because the products table has RLS enabled
// and only exposes SELECT to the public. Never check this key into git.

import { createClient } from "@supabase/supabase-js";

const url = process.env.SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceKey) {
  console.error(
    "Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY environment variable."
  );
  process.exit(1);
}

const supabase = createClient(url, serviceKey, {
  auth: { autoRefreshToken: false, persistSession: false },
});

async function fetchAllProducts() {
  const all = [];
  let skip = 0;
  const limit = 30;
  while (true) {
    const res = await fetch(
      `https://dummyjson.com/products?limit=${limit}&skip=${skip}`
    );
    if (!res.ok) throw new Error(`DummyJSON failed: ${res.status}`);
    const { products, total } = await res.json();
    all.push(...products);
    skip += products.length;
    if (!products.length || all.length >= total) break;
  }
  return all;
}

function toRow(p) {
  return {
    id: p.id,
    title: p.title,
    description: p.description,
    category: p.category,
    brand: p.brand ?? null,
    price: p.price,
    discount_percentage: p.discountPercentage ?? 0,
    rating: p.rating ?? 0,
    stock: p.stock ?? 0,
    thumbnail: p.thumbnail,
    images: p.images ?? [],
    tags: p.tags ?? [],
  };
}

async function main() {
  console.log("Fetching products from DummyJSON...");
  const products = await fetchAllProducts();
  console.log(`  got ${products.length} products`);

  const rows = products.map(toRow);

  // Upsert in batches of 100 to keep payloads small.
  const batchSize = 100;
  for (let i = 0; i < rows.length; i += batchSize) {
    const batch = rows.slice(i, i + batchSize);
    const { error } = await supabase
      .from("products")
      .upsert(batch, { onConflict: "id" });
    if (error) {
      console.error("Batch failed:", error);
      process.exit(1);
    }
    console.log(`  upserted ${Math.min(i + batchSize, rows.length)}/${rows.length}`);
  }

  const { count } = await supabase
    .from("products")
    .select("*", { count: "exact", head: true });
  console.log(`Done. products table now has ${count} rows.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
