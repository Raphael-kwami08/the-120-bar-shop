# Stock Display & Filtering Guide

## Overview

Updated the ecommerce app to display stock status and filter products/sizes based on availability.

---

## Changes Made

### 1️⃣ **SectionTwo.vue** (Home Page Products)

#### What Changed:

- **Fetch Stock Data**: Now fetches `product_stock` for all products on mount
- **Filter by Stock**: Only displays products with at least one size/variant having stock > 0
- **Stock Badge**: Shows green "✓ In Stock" badge on each product card
- **No Empty Products**: Products with zero stock across all sizes are hidden

#### Key Functions:

```javascript
// New: fetch stock for all products
async fetchProducts()

// New: check if product has any stock
hasStock(product)

// Updated: filter products to only show those with stock
selectProducts(category)
```

#### Result:

- Users only see available products
- Home page automatically updates when stock changes
- Category filters respect stock availability

---

### 2️⃣ **SizeSelector.vue** (Size Selection Component)

#### What Changed:

- **Accept Stock Data**: New prop `sizeStock` maps size → quantity
- **Disable Out-of-Stock Sizes**: Grayed out sizes with 0 stock
- **Show "Out" Badge**: Out-of-stock sizes display "Out" text
- **Prevent Selection**: Users can't click disabled size buttons

#### New Props:

```javascript
sizeStock: {
  type: Object,
  default: () => ({})
  // Example: { "S": 5, "M": 0, "L": 3 }
}
```

#### Result:

- Customers can only select sizes that are in stock
- Clear visual indication of unavailable sizes
- Prevents cart confusion

---

### 3️⃣ **shop/[id].vue** (Product Detail Page)

#### What Changed:

- **Available Sizes Computed**: Filters `product.sizes` to only show those with stock > 0
- **Size Stock Map**: Maps each size to its available quantity
- **Dynamic Button State**:
  - Disables if all sizes out of stock
  - Shows "Out of stock" text when no sizes available
  - Shows "Select a size" only for available sizes
- **Out of Stock Message**: Displays message when all sizes are out of stock
- **Stock Info Display**: Shows remaining stock badges for available sizes

#### New Computed Properties:

```javascript
// Maps size -> stock quantity
const sizeStockMap = computed(() => {...})

// Returns only sizes with stock > 0
const availableSizes = computed(() => {...})
```

#### Result:

- Product page only shows sizes with stock
- Clear messaging for out-of-stock situations
- Prevents invalid selections

---

## User Experience Flow

### Scenario 1: Product with Stock

```
Home Page
├── Product shown with "✓ In Stock" badge
└── → Click product
    └── Product Page
        ├── Only available sizes shown
        ├── Disabled sizes grayed out with "Out" badge
        ├── Stock quantity displayed
        └── Add to cart button enabled
```

### Scenario 2: Product with No Stock

```
Home Page
└── Product hidden (not shown in grid)
```

### Scenario 3: Product with Some Sizes Out

```
Home Page
├── Product shown with "✓ In Stock" badge (some sizes available)
└── → Click product
    └── Product Page
        ├── Only in-stock sizes are selectable
        ├── Out-of-stock sizes grayed out
        ├── "Out" badge shows on unavailable sizes
        └── Can only add available sizes to cart
```

---

## Database Integration

### Data Flow:

```
product_stock table
├── product_id (UUID)
├── size (text)
└── stock_quantity (integer)
     ↓
fetchProductStock($supabase, product_id)
     ↓
SectionTwo: Show/hide products
SizeSelector: Disable sizes
shop/[id]: Filter sizes
```

### Key Assumptions:

- Products with no sizes use `size: "default"`
- Products with sizes have one row per size
- `stock_quantity = 0` means out of stock
- Missing stock records are treated as no stock

---

## Testing Checklist

✅ **Home Page**

- [ ] Product with stock shows "✓ In Stock"
- [ ] Product with zero stock is hidden
- [ ] Category filters work correctly
- [ ] Multiple products with stock display

✅ **Product Page**

- [ ] Only in-stock sizes shown
- [ ] Out-of-stock sizes grayed out with "Out" badge
- [ ] Out-of-stock message appears when all sizes unavailable
- [ ] Stock quantity displays correctly
- [ ] Add to cart button state changes based on selection

✅ **Size Selection**

- [ ] Can select in-stock sizes
- [ ] Cannot select out-of-stock sizes
- [ ] Disabled styles apply correctly

✅ **Edge Cases**

- [ ] Products with no stock data (hidden)
- [ ] Products with one size out of many
- [ ] Category filters with partial stock

---

## File Changes Summary

| File               | Changes                                                    |
| ------------------ | ---------------------------------------------------------- |
| `SectionTwo.vue`   | Add stock fetch, hasStock(), filter logic, stock badge     |
| `SizeSelector.vue` | Add sizeStock prop, disable/style out-of-stock sizes       |
| `shop/[id].vue`    | Add availableSizes computed, sizeStockMap, update template |

---

## Notes

- Stock data is fetched asynchronously - products load after stock check
- Empty products (no stock) won't appear in the home carousel
- Stock updates don't require page reload - computed properties are reactive
- Sizes are only shown if they have `stock_quantity > 0`
- "Out" badge appears on disabled size buttons for clarity
