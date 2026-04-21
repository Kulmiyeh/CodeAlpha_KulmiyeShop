const BASE_URL = "https://dummyjson.com";

const handle = async (res) => {
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Request failed (${res.status}): ${text || res.statusText}`);
  }
  return res.json();
};

export const api = {
  async getProducts({ limit = 20, skip = 0, search = "", category = "" } = {}) {
    let url;
    if (search) {
      url = `${BASE_URL}/products/search?q=${encodeURIComponent(
        search
      )}&limit=${limit}&skip=${skip}`;
    } else if (category) {
      url = `${BASE_URL}/products/category/${encodeURIComponent(
        category
      )}?limit=${limit}&skip=${skip}`;
    } else {
      url = `${BASE_URL}/products?limit=${limit}&skip=${skip}`;
    }
    return handle(await fetch(url));
  },

  async getProduct(id) {
    return handle(await fetch(`${BASE_URL}/products/${id}`));
  },

  async getCategories() {
    return handle(await fetch(`${BASE_URL}/products/category-list`));
  },
};
