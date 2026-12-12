import products from "../data/products";

const endpoint =
  import.meta.env.VITE_SHEETS_URL?.trim();

export async function sheetRequest(action, payload) {
  if (!endpoint) {
    if (action === "products") {
      return new Response(
        JSON.stringify({
          success: true,

          products: products.map((p) => ({
            ...p,
            _id: p.sku,
            sellingPrice: p.price,
            status: "active",
          })),
        }),
        {
          status: 200,
        }
      );
    }

    throw new Error(
      "Google Sheets is not configured. Set VITE_SHEETS_URL and rebuild the website."
    );
  }

  let url;

  try {
    url = new URL(endpoint);
  } catch {
    throw new Error(
      "Invalid VITE_SHEETS_URL."
    );
  }

  if (url.protocol !== "https:") {
    throw new Error(
      "Google Sheets API must use HTTPS."
    );
  }

  url.searchParams.set("action", action);

  try {
    return await fetch(
      url.toString(),

      payload === undefined
        ? {
            cache: "no-store",
            redirect: "follow",
          }
        : {
            method: "POST",

            headers: {
              "Content-Type":
                "text/plain;charset=UTF-8",
            },

            body: JSON.stringify(payload),

            redirect: "follow",

            cache: "no-store",
          }
    );
  } catch {
    throw new Error(
      `Unable to connect to Google Sheets (${action}). Check your connection and deployed API URL.`
    );
  }
}