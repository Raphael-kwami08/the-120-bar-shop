# Stock Display - Visual Guide & Testing

## Home Page (Section Two) - Before & After

### BEFORE ❌

```
┌─────────────────────────────────────┐
│  Product 1                          │
│  [Image]                           │
│  "Basic Tee"                       │
│  GH¢ 120                           │
│  [Add to cart]                     │ ← May be out of stock!
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Product 2                          │
│  [Image]                           │
│  "Shorts"                          │
│  GH¢ 120                           │
│  [Add to cart]                     │ ← No stock info
└─────────────────────────────────────┘
```

### AFTER ✅

```
┌─────────────────────────────────────┐
│  Product 1                          │
│  [Image]                           │
│  "Basic Tee"                       │
│  GH¢ 120                           │
│  ✓ In Stock                        │ ← NEW: Stock badge!
│  [Add to cart]                     │
└─────────────────────────────────────┘

┌─────────────────────────────────────┐
│  Product 2 (OUT OF STOCK - HIDDEN)  │
│  NOT SHOWN AT ALL                  │
└─────────────────────────────────────┘
```

---

## Product Detail Page - Before & After

### BEFORE (No Size Filtering) ❌

```
Product: Premium Hoodie
GH¢ 120

Choose size:
┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐
│  XS  │ │  S   │ │  M   │ │  L   │ ← All clickable!
└──────┘ └──────┘ └──────┘ └──────┘   (even if 0 stock)

Stock: 0 (hidden or unclear)
[Add to cart - ENABLED]  ← Can add out-of-stock items!
```

### AFTER (Smart Size Filtering) ✅

```
Product: Premium Hoodie
GH¢ 120

Choose size:
┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐
│  XS  │ │  S   │ │  M   │ │  L   │ ← Only 3 shown!
└──────┘ └──────┘ └──────┘ └──────┘
         (S, M, L have stock)

┌────────────────────────────────────┐
│         ⚠️ Out of Stock            │ ← Message if all empty
│  (All sizes currently unavailable) │
└────────────────────────────────────┘

⏰ 5 in stock
[Add to cart - ENABLED]  ← Only when valid size selected
```

---

## Size Selector - Disabled States

### In Stock Size ✅

```
┌──────┐
│  S   │  ← Clickable (border: 2px solid #ddd)
└──────┘
```

### Out of Stock Size ❌

```
┌──────┐
│  M   │  ← Grayed out (opacity: 0.5, cursor: not-allowed)
│ Out  │  ← "Out" badge shown
└──────┘
```

### Selected Size ✓

```
┌──────┐
│  S   │  ← Black background, white text
│(ACTIVE)│
└──────┘
```

---

## Stock Display Badges

### Badge Colors & Meanings

#### 🟢 Green Badge (Home Page)

```
┌─────────────────┐
│ ✓ In Stock      │ ← Means at least ONE size available
└─────────────────┘
```

#### 🟡 Yellow Badge (Low Stock)

```
Only 3 left in stock  ← Shown on product detail page
```

#### 🔴 Red Badge (Out of Stock)

```
Out of stock  ← Shown on product detail page
```

---

## Database to UI Flow

```
product_stock table
│
├─ Product ID: abc123
├─ Size: S
├─ Stock: 5 ✅
│
├─ Size: M
├─ Stock: 0 ❌
│
└─ Size: L
   └─ Stock: 3 ✅

         ↓ fetchProductStock()

sizeStockMap = {
  "S": 5,
  "M": 0,
  "L": 3
}

         ↓

availableSizes = ["S", "L"]
    (only > 0)

         ↓

UI Renders:
- Size S: Enabled ✅
- Size M: Disabled ❌ (Out)
- Size L: Enabled ✅
```

---

## Testing Scenarios

### Test Case 1: Product with Mixed Stock

```
✅ Setup:
   - Product: "T-Shirt"
   - Size S: 5 units
   - Size M: 0 units
   - Size L: 3 units

✅ Expected Home Page:
   - Product shown with "✓ In Stock" badge

✅ Expected Shop Page:
   - Size S: Clickable, normal style
   - Size M: Grayed out, "Out" badge, not clickable
   - Size L: Clickable, normal style
   - Button: "Add to cart" enabled when S or L selected

✅ Expected Behavior:
   - User can ONLY add S or L to cart
   - M is prevented from selection
   - Stock updates when order placed
```

### Test Case 2: Product with All Sizes Out

```
✅ Setup:
   - Product: "Hoodie"
   - Size S: 0 units
   - Size M: 0 units
   - Size L: 0 units

✅ Expected Home Page:
   - Product HIDDEN (not shown)

✅ Expected Shop Page (if navigated directly):
   - Message: "All sizes are currently out of stock"
   - All size buttons: Disabled
   - Button: "Out of stock" text, disabled
```

### Test Case 3: Single Size Product (No Variants)

```
✅ Setup:
   - Product: "Jeans"
   - Size: "default"
   - Stock: 7 units

✅ Expected Home Page:
   - Product shown with "✓ In Stock" badge

✅ Expected Shop Page:
   - NO size selector shown
   - Stock badge: "7 available"
   - Button: "Add to cart" enabled
```

### Test Case 4: Single Size Product (Out of Stock)

```
✅ Setup:
   - Product: "Jeans"
   - Size: "default"
   - Stock: 0 units

✅ Expected Home Page:
   - Product HIDDEN

✅ Expected Shop Page (if navigated):
   - NO size selector shown
   - Stock badge: "Out of stock"
   - Button: "Out of stock" text, disabled
```

---

## Common Issues & Solutions

### ❌ Issue: Products still showing even with 0 stock

**Solution**: Verify `product_stock` table has entries for the product

- Check: `SELECT * FROM product_stock WHERE product_id = '...'`
- Ensure `stock_quantity > 0` for products to show

### ❌ Issue: Sizes showing even when out of stock

**Solution**: Check SizeSelector receives `sizeStock` prop correctly

- Verify `<SizeSelector :size-stock="sizeStockMap" />`
- Check browser console for any prop warnings

### ❌ Issue: Button not disabling when all sizes out

**Solution**: Check `availableSizes` computed property

- Should return empty array when all sizes have 0 stock
- Button checks: `:disabled="availableSizes?.length === 0"`

### ❌ Issue: Products hidden that should show

**Solution**: Check `hasStock()` function

- Needs to check if ANY size has stock_quantity > 0
- Not checking default correctly? Fix in `hasStock()`

---

## Quick Debug Steps

1. **Open Browser Console** (F12)
2. **Check Product Stock Data**

   ```javascript
   // In Vue devtools, check productStockMap
   this.productStockMap["product-id"];
   ```

3. **Check Available Sizes**

   ```javascript
   // Should show only sizes with stock > 0
   this.availableSizes;
   ```

4. **Check Database**

   ```sql
   SELECT product_id, size, stock_quantity
   FROM product_stock
   WHERE stock_quantity = 0;
   ```

5. **Test Manually**
   - Update stock_quantity in DB
   - Refresh page
   - Check if UI updates correctly

---

## Deployment Checklist

- [ ] All product_stock records created
- [ ] Stock quantities set correctly for each size
- [ ] SectionTwo showing only in-stock products
- [ ] Product page filtering sizes correctly
- [ ] Size buttons disabled for 0 stock
- [ ] Stock badges displaying
- [ ] Out-of-stock message appearing when needed
- [ ] Add to cart prevents invalid selections
- [ ] Database queries performant (consider indexing)

---

Ready to go live! 🚀
