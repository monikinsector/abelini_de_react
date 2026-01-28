export type WishlistItem = {
    variant_id: string;
    quantity: number;
    properties: {
        key: string;
        value: string;
    }[];
}

export type WishlistItemSimplified = {
    variant_id: string;
    quantity: number;
    properties: Record<string, string>;
}

export const calculatePrice = async (priceParam: string) => {
    try{
    const priceData = JSON.parse(priceParam);
      const price = await fetch("https://erp.abelini.com/shopify/api/new_calculate_price.php", {
        method: "POST",
        body: JSON.stringify(priceData),
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${"eyJ0eXAiOiJKV1QiLCJhbGciOiJIUzI1NiJ9.eyJpYXQiOjE3NDgzNDMzMTYsImlzcyI6Imh0dHBzOi8vZXJwLmFiZWxpbmkuY29tLyJ9.jMDU762J-JX7Y5AA3mxeFYFu8xtaBCInpqnwirrNYpo"}`,
        },
      })
      const raw = await price.json();

      return {success: true, data: raw};
      console.log("result", raw)
    }catch(err){
      console.error("Error calculating price:", err)
      return {success: false, error: err};
    }
}