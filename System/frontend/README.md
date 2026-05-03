# Frontend Pages

All pages live under `src/layout/`. Shared UI components (Header, Footer, Banner) are in `src/component/`.

---

## Pages

### `/` — Home Page (`HomePage.jsx`)
- Displays a hero banner with a call-to-action button
- Shows category filter buttons (All / Leafy / Root / Fruit) with images
- Clicking a category navigates to the Product page pre-filtered by that category

---

### `/product` — Product Listing (`Product.jsx`)
- Lists all available products fetched from the API
- **Sidebar** — filter by category and toggle organic-only view
- **Search** — filters products by the global search term in the header
- **Product cards** — show product image, name, price, stock level, and an organic certification badge with expiry details
- **AI Recipe** — select multiple products and trigger an AI-generated recipe suggestion (powered by Ollama)
- **Add to cart** — add any in-stock product to the shopping cart

---

### `/cart` — Shopping Cart (`Cart.jsx`)
- Lists all items currently in the cart
- Adjust item quantity (respects stock limit) or remove individual items
- Clear the entire cart
- Shows subtotal, shipping fee (free for orders ≥ $200), and total
- Proceed to checkout button

---

### `/checkout` — Checkout (`Checkout.jsx`)
- **Step 1** — review order summary (items, quantities, totals)
- **Step 2** — confirm or enter shipping details (name, phone, street, city, zip)
- **Step 3** — enter payment details (credit card number, expiry, CVV)
- **Step 4** — confirmation screen after the order is placed
- Validates stock availability before placing the order
- Requires the user to be logged in and have a saved address

---

### `/myorders` — My Orders (`MyOrders.jsx`)
- Displays all orders placed by the logged-in customer
- Each order shows a visual progress bar: Pending → Confirmed → In Transit → Delivered
- Expand an order to see line items, payment info, and delivery details
- Manual refresh button to poll for status updates
- Redirects to login if the user is not authenticated

---

### `/profile` — Profile (`Profile.jsx`)
- Shows the logged-in user's account information and order summary
- **Farmers / Admins** — manage their own product listings (add, edit, delete)
- **Add Item modal** (`AddItem.jsx`) — form to create a new product with multilingual names (EN / 繁中 / 简中), category, price, stock, unit, image, and organic certification flag
- Displays the user's own product reviews
- Logout button

---

### `/reviews` — Reviews (`Reviews.jsx`)
- Displays all product reviews from all customers, sorted by newest first
- Filter reviews by star rating (1–5)
- Logged-in users can submit a new review (select product, rating, comment)

---

### `/admin` — Admin Dashboard (`AdminDashboard.jsx`)
- Accessible to users with the `admin` role only
- **Overview tab** — key metrics (total users, products, orders, revenue), orders by status, payment method breakdown, sales by category, top-selling products, and product ratings
- **Orders tab** — paginated list of all orders with expandable detail rows showing items, payment, and delivery info
- **Recent Reviews tab** — latest customer reviews across all products
- Fetches data from multiple stats API endpoints on load with a manual refresh option

---

### `/recipe` — AI Recipe Panel (`Recipe.jsx`)
- Embedded as a floating panel inside the Product page (not a standalone route)
- Select one or more products on the Product page to activate it
- Calls the backend `/api/ask` endpoint which forwards the request to the local Ollama LLM
- Returns a list of recipe suggestions based on the selected ingredients
- Click a recipe to fetch and display step-by-step cooking instructions

---

### `/fontsize` — Font Size Settings (`FontSize.jsx`)
- Lets users pick a preferred font size: Small (14px) / Medium (16px) / Large (18px) / XLarge (20px)
- Live preview of the selected size using sample text
- The chosen size is applied globally across the entire app

---

## Directory Tree

```
frontend/
├── Dockerfile.frontend
├── eslint.config.js
├── index.html
├── package.json
├── README.md
├── vite.config.js
├── public/
│   ├── account.png
│   ├── cooking.png
│   ├── favicon.png
│   ├── search.png
│   ├── shopping-cart.png
│   ├── banner/           # Hero banner images
│   ├── category/         # Category icon images (all, leafy, root, fruit)
│   └── product_images/   # Product photos served statically
└── src/
    ├── main.jsx          # React entry point
    ├── App.jsx           # Root component — routing & global state
    ├── App.css
    ├── index.css
    ├── i18n.ts           # Translation strings (EN / 繁中 / 简中)
    ├── component/        # Shared UI components
    │   ├── Banner.jsx    # Hero banner
    │   ├── Header.jsx    # Top navigation bar
    │   └── Footer.jsx    # Site footer
    └── layout/           # Page components
        ├── HomePage.jsx
        ├── Product.jsx
        ├── Recipe.jsx    # AI recipe panel (embedded in Product)
        ├── AddItem.jsx   # Add/edit product form (embedded in Profile)
        ├── Cart.jsx
        ├── Checkout.jsx
        ├── MyOrders.jsx
        ├── Profile.jsx
        ├── Reviews.jsx
        ├── AdminDashboard.jsx
        └── FontSize.jsx
```
