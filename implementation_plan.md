# Mr. Laptop — eCommerce Website Implementation Plan

A customer-facing laptop eCommerce store built with React.js (Vite + Tailwind CSS) on the frontend and Django REST Framework on the backend.

---

## Project Structure

```
Mr_Laptop/
├── backend/          # Django REST Framework
└── frontend/         # React + Vite + Tailwind CSS
```

---

## Open Questions

> [!IMPORTANT]
> **Where should the project be created?**
> Based on the workspace, the project will be created at:
> `C:\Users\DITEL\Desktop\Sandeep\Mr_Laptop\`

> [!NOTE]
> **Cart handling** will be **frontend-only** (React context + localStorage) to keep it simple — no backend session cart needed. Orders are persisted to the DB on checkout.

> [!NOTE]
> **Database**: SQLite will be used for development (easy setup, no external DB server needed). Can be migrated to PostgreSQL for production.

---

## Proposed Changes

### Backend — Django REST Framework

#### Project Bootstrap
- Run: `django-admin startproject mr_laptop_backend .` inside `backend/`
- App: `python manage.py startapp store`

---

#### [NEW] `backend/store/models.py`
- **Category** — `id`, `name`, `slug`
- **Product** — `id`, `category(FK)`, `name`, `slug`, `brand`, `price`, `discount_price`, `description`, `specs(JSONField)`, `stock`, `is_featured`, `created_at`
- **ProductImage** — `product(FK)`, `image`, `is_primary`
- **Customer** — `name`, `email`, `phone`, `address`, `city`, `state`, `pincode`
- **Order** — `customer(FK)`, `status(pending/confirmed/shipped/delivered)`, `total_amount`, `notes`, `created_at`
- **OrderItem** — `order(FK)`, `product(FK)`, `quantity`, `price_at_purchase`

---

#### [NEW] `backend/store/serializers.py`
- `CategorySerializer`
- `ProductImageSerializer`
- `ProductListSerializer` (lightweight — for listing page)
- `ProductDetailSerializer` (full — includes specs, images)
- `CustomerSerializer`
- `OrderItemSerializer`
- `OrderCreateSerializer` (write — validates + creates order + items)
- `OrderSerializer` (read — for admin/confirmation)

---

#### [NEW] `backend/store/views.py`
| Endpoint | Method | Description |
|---|---|---|
| `/api/categories/` | GET | List all categories |
| `/api/products/` | GET | List products (filter by brand, category, RAM, storage, price) |
| `/api/products/{slug}/` | GET | Product detail |
| `/api/products/featured/` | GET | Featured products for home page |
| `/api/orders/` | POST | Create order (checkout) |

---

#### [NEW] `backend/store/admin.py`
- `ProductAdmin` — inline images, list_display, search, filters
- `CategoryAdmin`
- `OrderAdmin` — read-only order items inline, status dropdown
- `CustomerAdmin`

---

#### [NEW] `backend/mr_laptop_backend/settings.py` (modified)
- Add CORS headers (`django-cors-headers`)
- Media files config (`MEDIA_URL`, `MEDIA_ROOT`)
- REST Framework settings (pagination, default renderers)
- Installed apps: `store`, `rest_framework`, `corsheaders`

---

#### [NEW] `backend/requirements.txt`
```
django>=4.2
djangorestframework>=3.14
django-cors-headers>=4.3
Pillow>=10.0
```

---

### Frontend — React + Vite + Tailwind CSS

#### Project Bootstrap
- Run: `npm create vite@latest . -- --template react` inside `frontend/`
- Install: `tailwindcss`, `axios`, `react-router-dom`, `react-icons`, `swiper`, `react-hot-toast`

---

#### [NEW] `frontend/src/context/CartContext.jsx`
- Cart state managed via React Context
- Persisted to `localStorage`
- Actions: `addToCart`, `removeFromCart`, `updateQuantity`, `clearCart`
- Computed: `totalItems`, `totalPrice`

---

#### Pages & Components

| File | Description |
|---|---|
| `pages/HomePage.jsx` | Hero banner, featured products grid, brand strip |
| `pages/ProductListPage.jsx` | Product grid + sidebar filters (brand, price, RAM, storage) |
| `pages/ProductDetailPage.jsx` | Image gallery, specs table, add-to-cart |
| `pages/CartPage.jsx` | Cart items, quantity controls, order summary |
| `pages/CheckoutPage.jsx` | Customer details form, order summary, submit |
| `pages/OrderConfirmationPage.jsx` | Success message + order summary |
| `pages/ContactPage.jsx` | Contact form + info (static) |
| `components/Navbar.jsx` | Logo, nav links, cart icon with badge |
| `components/Footer.jsx` | Links, contact info, copyright |
| `components/ProductCard.jsx` | Card with image, name, price, add-to-cart |
| `components/FilterSidebar.jsx` | Checkbox filters for brand/RAM/storage + price range |
| `components/ImageGallery.jsx` | Main image + thumbnail strip |
| `components/CartItem.jsx` | Single cart row with qty +/- and remove |
| `components/Spinner.jsx` | Loading spinner |
| `services/api.js` | Axios instance + all API calls |

---

#### [NEW] `frontend/src/services/api.js`
```js
// Base URL: http://localhost:8000/api
// getCategories(), getProducts(filters), getProductBySlug(slug),
// getFeaturedProducts(), createOrder(payload)
```

---

## Design System

| Token | Value |
|---|---|
| Primary | `#1e40af` (deep blue) |
| Accent | `#f59e0b` (amber) |
| Background | `#f8fafc` |
| Surface | `#ffffff` |
| Text | `#1e293b` |
| Font | Inter (Google Fonts) |

- Tailwind CSS utility classes throughout
- `SwiperJS` for hero banner carousel
- `react-hot-toast` for cart notifications
- Fully responsive — mobile-first grid layouts

---

## Verification Plan

### Automated
- Django: `python manage.py check` + `python manage.py migrate`
- React: `npm run build` (no TS errors, no broken imports)

### Manual Browser Testing
- Home page renders with featured products
- Filters work on product listing page
- Product detail page loads with image gallery
- Add to cart, update qty, remove from cart
- Checkout form validation (required fields, email format)
- Order confirmation page displays after submit
- Django admin panel accessible at `/admin/`
- Product image upload works in admin

### API Testing
- `GET /api/products/` returns product list
- `GET /api/products/{slug}/` returns full detail
- `GET /api/products/?brand=dell&min_price=30000` returns filtered results
- `POST /api/orders/` with valid payload returns 201

