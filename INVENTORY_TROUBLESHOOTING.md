# Inventory Tracking - Troubleshooting & Common Issues

## ❓ FAQ

### Q: Why is stock showing as 0 even though I set it?

**A:**

1. Verify stock records were created in `product_stock` table
2. Check that you're editing the right product (UUID match)
3. Verify the size matches exactly (case-sensitive)
4. Check browser console for errors: `await fetchProductStock($supabase, productId)`

### Q: Customer can still add items when out of stock

**A:**

1. Stock display updates but might be cached
2. Hard refresh the product page (Cmd+Shift+R)
3. Check if `currentStock` computed property is calculating correctly
4. Verify `isOutOfStock` is being used in the template

### Q: Orders are completing but stock not deducting

**A:**

1. Check cart page console for stock deduction errors
2. Verify `decreaseStock()` is being called (should see "STOCK DEDUCTION" log)
3. If stock record doesn't exist, system creates it (check logs)
4. Manually check `product_stock` table in Supabase

### Q: Low stock section doesn't show on dashboard

**A:**

1. Verify `loadLowStockProducts()` is being called on mount
2. Check if products actually have stock < 3
3. Refresh dashboard (data loads on mount)
4. Check browser console for `fetchLowStockProducts` errors

### Q: Creating product creates duplicate stock records

**A:**

1. Stock records should only create once via `createProductStock()`
2. If duplicates exist, manually delete extras in Supabase
3. Future creates will prevent duplicates (constraint on product_id + size)
4. Edit product sizes to test sync logic

---

## 🔍 Debugging Commands

### Check if stock record exists:

```javascript
// In browser console
const { data } = await $supabase
  .from("product_stock")
  .select("*")
  .eq("product_id", "PRODUCT_UUID")
  .eq("size", "M");

console.log(data);
```

### View all stock for a product:

```javascript
const { data } = await $supabase
  .from("product_stock")
  .select("*")
  .eq("product_id", "PRODUCT_UUID");

console.log(data);
```

### Check low stock query:

```javascript
const { data } = await $supabase
  .from("product_stock")
  .select("*, products:product_id(name)")
  .lt("stock_quantity", 3)
  .order("stock_quantity", { ascending: true });

console.log(data);
```

### Manual stock update:

```javascript
const { error } = await $supabase
  .from("product_stock")
  .update({ stock_quantity: 50 })
  .eq("product_id", "PRODUCT_UUID")
  .eq("size", "M");

console.log(error || "Updated!");
```

---

## 📋 Common Scenarios

### Scenario 1: Creating T-Shirt with sizes

```
Expected behavior:
1. Admin creates product "Cool Tee"
2. Selects "T-Shirts" category (requires sizes)
3. Sizes auto-populate: XS, S, M, L
4. Modal shows "Stock by Size" section
5. Admin enters: XS=10, S=20, M=30, L=15
6. Clicks Save
7. Result: 4 rows in product_stock, all with correct quantities
```

### Scenario 2: Editing to add size

```
Expected behavior:
1. Admin edits "Cool Tee"
2. Changes sizes from [XS, S, M, L] → [XS, S, M, L, XL]
3. Stock values load: XS=10, S=20, M=30, L=15 (XL=undefined)
4. Admin enters XL=25
5. Clicks Save
6. Result: New XL row created, others updated
```

### Scenario 3: Buying last item

```
Expected behavior:
1. Product has 1 unit in stock (size M)
2. Customer views page → "Only 1 left" badge
3. Customer adds to cart → succeeds
4. In cart → quantity = 1
5. Customer tries + button → error "Only 1 in stock"
6. Places order → stock becomes 0
7. Stock page now shows "Out of stock"
```

### Scenario 4: Bulk order when insufficient stock

```
Expected behavior:
1. Cart has: T-Shirt(M)=5 units, Jeans(default)=20 units
2. Jeans only have 15 in stock
3. Customer clicks "Place order"
4. System checks both items
5. Error: "Insufficient stock for Jeans: Only 15 available"
6. Order is NOT created
7. Customer must remove items or wait for restock
```

---

## 🛠️ Manual Fixes

### Fix: Product has no stock record

```sql
-- Create missing stock records for a product
INSERT INTO product_stock (product_id, size, stock_quantity)
VALUES
  ('PRODUCT_UUID', 'default', 0)
ON CONFLICT DO NOTHING;
```

### Fix: Stock quantity is wrong

```sql
-- Update specific size stock
UPDATE product_stock
SET stock_quantity = 100
WHERE product_id = 'PRODUCT_UUID'
AND size = 'M';
```

### Fix: Orphaned sizes

```sql
-- Delete old sizes that product no longer has
DELETE FROM product_stock
WHERE product_id = 'PRODUCT_UUID'
AND size NOT IN ('XS', 'S', 'M', 'L');
```

### Fix: Negative stock

```sql
-- Clamp all stock to 0 minimum
UPDATE product_stock
SET stock_quantity = GREATEST(stock_quantity, 0);
```

---

## 📊 Monitoring Stock

### Daily Checks

- [ ] Login to admin dashboard
- [ ] Check "Low Stock Alert" section
- [ ] Restock items < 3 units
- [ ] Check recent orders in admin/orders page

### Weekly Checks

- [ ] Query Supabase: total inventory value
- [ ] Check for negative stock (shouldn't exist)
- [ ] Verify no orphaned stock records
- [ ] Check product_stock table size

### Monthly Checks

- [ ] Analyze best sellers (highest stock deductions)
- [ ] Plan restock based on trends
- [ ] Archive old orders to clean up database
- [ ] Audit for data inconsistencies

---

## 🚨 Critical Issues

### Issue: Stock goes negative

**Impact:** Can't track true inventory  
**Fix:**

```sql
UPDATE product_stock
SET stock_quantity = 0
WHERE stock_quantity < 0;
```

**Prevent:** All decreaseStock() calls use Math.max(0, ...)

### Issue: Duplicate stock records

**Impact:** UI shows multiple values  
**Fix:** Delete duplicates, keep one per size

```sql
DELETE FROM product_stock
WHERE id NOT IN (
  SELECT MIN(id)
  FROM product_stock
  GROUP BY product_id, size
);
```

### Issue: Order completed but stock not updated

**Impact:** System thinks items are in stock when sold  
**Fix:** Manually verify order_items exist, then deduct stock

```sql
-- See what was ordered
SELECT * FROM order_items WHERE order_id = 'ORDER_UUID';

-- Manually deduct if system failed
UPDATE product_stock
SET stock_quantity = stock_quantity - QUANTITY
WHERE product_id = 'PRODUCT_UUID'
AND size = 'SIZE';
```

---

## 📞 When to Check Logs

- Customer can't add to cart → check console for checkStock errors
- Order won't complete → check decreaseStock logs
- Dashboard won't load → check fetchLowStockProducts errors
- Product page blank → check fetchProductStock errors

All functions log errors to browser console for debugging.

---

## ✅ Validation Checklist

Before going live:

- [ ] All products with sizes have stock records
- [ ] All non-sized products have 'default' stock record
- [ ] No negative stock quantities
- [ ] Product detail page shows correct stock
- [ ] Out of stock products disable Add to Cart
- [ ] Cart validates before increasing quantity
- [ ] Orders complete with stock deduction
- [ ] Dashboard shows low stock alerts
- [ ] Admin orders show remaining stock

---

## 🔐 Data Integrity

**Guarantees:**

- ✅ Stock never goes negative (Math.max)
- ✅ No orphaned orders (validated before create)
- ✅ No duplicate stock rows (per product+size)
- ✅ Consistent across pages (single source: product_stock table)
- ✅ Recoverable from errors (logged + visible to user)

**Constraints (in Supabase):**

- product_id FK → products.id
- stock_quantity default = 0
- size default = 'default'
- Unique: (product_id, size) to prevent duplicates

---

Last Updated: Feb 13, 2026
System: Production Ready
Version: 1.0
