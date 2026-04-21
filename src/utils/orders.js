import { supabase } from "../lib/supabase.js";

const fromOrderRow = (row) => ({
  id: row.id,
  status: row.status,
  subtotal: Number(row.subtotal),
  shipping: Number(row.shipping),
  tax: Number(row.tax),
  total: Number(row.total),
  shippingInfo: row.shipping_address ?? null,
  createdAt: row.created_at,
  items: (row.order_items ?? []).map((i) => ({
    id: i.product_id,
    title: i.title,
    price: Number(i.price),
    quantity: i.quantity,
    thumbnail: i.thumbnail,
  })),
});

export const ordersApi = {
  async create({ items, subtotal, shipping, tax, total, shippingInfo }) {
    const {
      data: { user },
      error: userErr,
    } = await supabase.auth.getUser();
    if (userErr) throw new Error(userErr.message);
    if (!user) throw new Error("You must be signed in to place an order.");

    const { data: order, error: orderErr } = await supabase
      .from("orders")
      .insert({
        user_id: user.id,
        status: "placed",
        subtotal,
        shipping,
        tax,
        total,
        shipping_address: shippingInfo,
      })
      .select()
      .single();
    if (orderErr) throw new Error(orderErr.message);

    const itemRows = items.map((item) => ({
      order_id: order.id,
      product_id: item.id,
      title: item.title,
      price: item.price,
      quantity: item.quantity,
      thumbnail: item.thumbnail,
    }));

    const { error: itemsErr } = await supabase.from("order_items").insert(itemRows);
    if (itemsErr) throw new Error(itemsErr.message);

    return { ...fromOrderRow(order), items };
  },

  async list() {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .order("created_at", { ascending: false });
    if (error) throw new Error(error.message);
    return (data ?? []).map(fromOrderRow);
  },

  async get(id) {
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("id", id)
      .maybeSingle();
    if (error) throw new Error(error.message);
    if (!data) return null;
    return fromOrderRow(data);
  },
};
