import { supabase, hasSupabaseConfig } from "../lib/supabase.js";

// Shape the API returns matches what the UI expects:
//   { products, total } for lists, and camelCase fields on each product.
// If Supabase isn't configured we fall back to the public DummyJSON API so the
// app still renders (useful before wiring up env vars).

const DUMMY_BASE = "https://dummyjson.com";

const fromRow = (row) => ({
  id: row.id,
  title: row.title,
  description: row.description,
  category: row.category,
  brand: row.brand,
  price: Number(row.price),
  discountPercentage: Number(row.discount_percentage ?? 0),
  rating: Number(row.rating ?? 0),
  stock: row.stock ?? 0,
  thumbnail: row.thumbnail,
  images: Array.isArray(row.images) ? row.images : [],
  tags: Array.isArray(row.tags) ? row.tags : [],
});

const handle = async (res) => {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
};

const dummy = {
  async getProducts({ limit, skip, search, category }) {
    let url;
    if (search) {
      url = `${DUMMY_BASE}/products/search?q=${encodeURIComponent(
        search
      )}&limit=${limit}&skip=${skip}`;
    } else if (category) {
      url = `${DUMMY_BASE}/products/category/${encodeURIComponent(
        category
      )}?limit=${limit}&skip=${skip}`;
    } else {
      url = `${DUMMY_BASE}/products?limit=${limit}&skip=${skip}`;
    }
    return handle(await fetch(url));
  },
  async getProduct(id) {
    return handle(await fetch(`${DUMMY_BASE}/products/${id}`));
  },
  async getCategories() {
    return handle(await fetch(`${DUMMY_BASE}/products/category-list`));
  },
};

export const api = {
  async getProducts({ limit = 20, skip = 0, search = "", category = "" } = {}) {
    if (!hasSupabaseConfig) return dummy.getProducts({ limit, skip, search, category });

    let query = supabase.from("products").select("*", { count: "exact" });
    if (category) query = query.eq("category", category);
    if (search) {
      const like = `%${search}%`;
      query = query.or(
        `title.ilike.${like},description.ilike.${like},brand.ilike.${like}`
      );
    }
    query = query.order("id", { ascending: true }).range(skip, skip + limit - 1);

    const { data, count, error } = await query;
    if (error) throw new Error(error.message);
    return { products: (data ?? []).map(fromRow), total: count ?? 0 };
  },

  async getProduct(id) {
    if (!hasSupabaseConfig) return dummy.getProduct(id);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) throw new Error("Product not found");
    return fromRow(data);
  },

  async getCategories() {
    if (!hasSupabaseConfig) return dummy.getCategories();
    const { data, error } = await supabase
      .from("products")
      .select("category")
      .not("category", "is", null);
    if (error) throw new Error(error.message);
    const set = new Set();
    (data ?? []).forEach((r) => r.category && set.add(r.category));
    return Array.from(set).sort();
  },
};
