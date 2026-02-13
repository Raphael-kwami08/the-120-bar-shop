/**
 * Inventory Stock Management Utilities
 * Handles all stock-related operations with product_stock table
 */

export interface StockRecord {
  id: string;
  product_id: string;
  size: string;
  stock_quantity: number;
  created_at: string;
}

/**
 * Fetch stock for a product (by all sizes or specific size)
 * Returns 0 if no stock record exists (for graceful degradation)
 */
export async function fetchProductStock(
  supabase: any,
  productId: string,
  size?: string | null,
): Promise<StockRecord | StockRecord[] | null> {
  try {
    let query = supabase
      .from("product_stock")
      .select("id, product_id, size, stock_quantity, created_at")
      .eq("product_id", productId);

    if (size !== undefined && size !== null) {
      query = query.eq("size", size);
      const { data, error } = await query.single();

      if (error && error.code === "PGRST116") {
        // No row found - return default 0 stock
        return {
          id: "",
          product_id: productId,
          size,
          stock_quantity: 0,
          created_at: new Date().toISOString(),
        };
      }
      return error ? null : data;
    } else {
      const { data, error } = await query;

      if (error) {
        // Return empty array on error
        return [];
      }

      // If no records, return empty array (not null)
      return data || [];
    }
  } catch (err) {
    console.error("Stock fetch error:", err);
    return null;
  }
}

/**
 * Create stock records for a product
 * Used after product creation
 */
export async function createProductStock(
  supabase: any,
  productId: string,
  sizes: string[] | null,
): Promise<{ success: boolean; error?: string }> {
  try {
    const records = [];

    if (!sizes || sizes.length === 0) {
      // Single default stock entry
      records.push({
        product_id: productId,
        size: "default",
        stock_quantity: 0,
      });
    } else {
      // One entry per size
      sizes.forEach((size) => {
        records.push({
          product_id: productId,
          size,
          stock_quantity: 0,
        });
      });
    }

    const { error } = await supabase.from("product_stock").insert(records);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Update stock quantity for a product size
 */
export async function updateStock(
  supabase: any,
  productId: string,
  size: string | null,
  quantity: number,
): Promise<{ success: boolean; error?: string }> {
  try {
    const sizeKey = size || "default";

    const { error } = await supabase
      .from("product_stock")
      .update({ stock_quantity: quantity })
      .eq("product_id", productId)
      .eq("size", sizeKey);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Decrease stock after order placement
 * Prevents stock from going below 0
 * Creates record if it doesn't exist
 */
export async function decreaseStock(
  supabase: any,
  productId: string,
  size: string | null,
  quantity: number,
): Promise<{ success: boolean; error?: string }> {
  try {
    const sizeKey = size || "default";

    // Fetch current stock
    const { data: current, error: fetchError } = await supabase
      .from("product_stock")
      .select("stock_quantity")
      .eq("product_id", productId)
      .eq("size", sizeKey)
      .single();

    if (fetchError && fetchError.code === "PGRST116") {
      // No record exists - create one with stock = -quantity (then clamp to 0)
      const { error: insertError } = await supabase
        .from("product_stock")
        .insert({
          product_id: productId,
          size: sizeKey,
          stock_quantity: 0,
        });

      if (insertError) {
        return { success: false, error: insertError.message };
      }

      return { success: true };
    }

    if (fetchError) {
      return { success: false, error: "Stock record not found" };
    }

    const newQuantity = Math.max(0, (current?.stock_quantity || 0) - quantity);

    // Update stock
    const { error: updateError } = await supabase
      .from("product_stock")
      .update({ stock_quantity: newQuantity })
      .eq("product_id", productId)
      .eq("size", sizeKey);

    if (updateError) {
      return { success: false, error: updateError.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Check if sufficient stock is available
 * Gracefully handles missing stock records (treats as 0)
 */
export async function checkStock(
  supabase: any,
  productId: string,
  size: string | null,
  requiredQuantity: number,
): Promise<{ available: boolean; currentStock: number }> {
  try {
    const stock = await fetchProductStock(supabase, productId, size);

    let currentStock = 0;

    if (stock === null) {
      // Fetch error - assume no stock
      currentStock = 0;
    } else if (Array.isArray(stock)) {
      // Shouldn't happen in single fetch, but handle it
      currentStock = stock.length > 0 && stock[0] ? stock[0].stock_quantity : 0;
    } else if (stock && typeof stock === "object") {
      // Single stock record
      currentStock = (stock as StockRecord).stock_quantity || 0;
    }

    return {
      available: currentStock >= requiredQuantity,
      currentStock,
    };
  } catch (err) {
    console.error("Stock check error:", err);
    // On error, deny purchase (safe default)
    return { available: false, currentStock: 0 };
  }
}

/**
 * Delete stock records for sizes that were removed
 */
export async function deleteStockForSizes(
  supabase: any,
  productId: string,
  sizes: string[],
): Promise<{ success: boolean; error?: string }> {
  try {
    const { error } = await supabase
      .from("product_stock")
      .delete()
      .eq("product_id", productId)
      .not("size", "in", `(${sizes.map((s) => `"${s}"`).join(",")})`);

    if (error) {
      return { success: false, error: error.message };
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Sync stock for product after size changes
 * - Add new stock records for new sizes
 * - Delete stock records for removed sizes
 */
export async function syncProductStock(
  supabase: any,
  productId: string,
  newSizes: string[] | null,
): Promise<{ success: boolean; error?: string }> {
  try {
    // Fetch existing stock
    const existingStocks = (await fetchProductStock(supabase, productId)) as
      | StockRecord[]
      | null;
    const existingSizes =
      existingStocks?.map((s) => s.size).filter((s) => s !== "default") || [];

    if (!newSizes || newSizes.length === 0) {
      // Product has no sizes, ensure only 'default' exists
      const toDelete = existingSizes.filter((s) => s !== "default");
      if (toDelete.length > 0) {
        const { error } = await supabase
          .from("product_stock")
          .delete()
          .eq("product_id", productId)
          .in("size", toDelete);

        if (error) {
          return { success: false, error: error.message };
        }
      }
    } else {
      // Product has sizes
      // Add new sizes
      const newSizesToAdd = newSizes.filter((s) => !existingSizes.includes(s));
      if (newSizesToAdd.length > 0) {
        const records = newSizesToAdd.map((size) => ({
          product_id: productId,
          size,
          stock_quantity: 0,
        }));

        const { error } = await supabase.from("product_stock").insert(records);

        if (error) {
          return { success: false, error: error.message };
        }
      }

      // Remove deleted sizes
      const sizesToDelete = existingSizes.filter((s) => !newSizes.includes(s));
      if (sizesToDelete.length > 0) {
        const { error } = await supabase
          .from("product_stock")
          .delete()
          .eq("product_id", productId)
          .in("size", sizesToDelete);

        if (error) {
          return { success: false, error: error.message };
        }
      }
    }

    return { success: true };
  } catch (err: any) {
    return { success: false, error: err.message };
  }
}

/**
 * Fetch low stock products (stock < threshold)
 * Gracefully handles missing stock records
 */
export async function fetchLowStockProducts(
  supabase: any,
  threshold: number = 3,
): Promise<
  Array<{
    product_id: string;
    product_name: string;
    size: string;
    stock_quantity: number;
  }>
> {
  try {
    const { data, error } = await supabase
      .from("product_stock")
      .select(
        `
        id,
        product_id,
        size,
        stock_quantity,
        products:product_id (name)
      `,
      )
      .lt("stock_quantity", threshold)
      .order("stock_quantity", { ascending: true });

    if (error) {
      console.error("Low stock query error:", error);
      return [];
    }

    if (!data || data.length === 0) {
      return [];
    }

    return data.map((item: any) => ({
      product_id: item.product_id,
      product_name: item.products?.name || "Unknown",
      size: item.size || "default",
      stock_quantity: item.stock_quantity ?? 0,
    }));
  } catch (err) {
    console.error("Error fetching low stock products:", err);
    return [];
  }
}
