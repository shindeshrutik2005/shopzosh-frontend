# ShopZosh – E-commerce Platform (Frontend)

A modern, responsive e-commerce frontend built with React, Redux, Material UI, and Tailwind CSS. Provides a complete customer shopping experience and admin management interface.

## Project Overview

ShopZosh Frontend is the customer-facing and admin management interface for the ShopZosh E-commerce Platform. It communicates with the [ShopZosh Backend](https://github.com/shindeshrutik2005/shopzosh-backend) via REST APIs to deliver a full-featured online shopping experience.

**Live URLs:**
- Frontend: `http://localhost:3001`
- Backend API: `http://localhost:5454`

## Technologies Used

| Category | Technologies |
|----------|--------------|
| **Core** | React 19, React Router 7, Redux 5, Redux Thunk |
| **UI Framework** | Material UI (MUI) v9.5, @emotion/react, @emotion/styled |
| **Styling** | Tailwind CSS 3.4, Heroicons |
| **HTTP Client** | Axios |
| **Carousel** | React Alice Carousel |
| **Testing** | Jest, React Testing Library, @testing-library/jest-dom |
| **Build Tool** | Create React App (react-scripts 5.0) |
| **Language** | JavaScript (ES6+) |

## Customer Features

- **Home Page** – Hero carousel, featured categories, product sections
- **Product Catalog** – Filterable product listing by category, color, size, price, discount, stock
- **Product Details** – Image gallery, size selection, quantity, add to cart/wishlist, reviews
- **Search** – Database-backed search with autocomplete suggestions, word-splitting, AND logic filtering
- **Shopping Cart** – Persistent cart, quantity updates, stable item positions, distinct product count
- **Wishlist** – Add/remove products, move to cart
- **Checkout** – Address selection, order summary, Razorpay payment integration
- **Order Management** – Order history, order details, order cancellation
- **User Profile** – Account information, address management
- **Company Pages** – About Us, Our Story, Contact Us, Stores
- **Information Pages** – Privacy Policy, Terms & Conditions, Returns, Shipping, Support
- **Responsive Design** – Mobile-first, works on all screen sizes

## Admin Features

- **Admin Login** – Secure JWT-based authentication
- **Dashboard** – Sales overview, recent orders, recent products, low-stock alerts
- **Product Management** – Create, edit, delete products with category assignment
- **Category Management** – Hierarchical categories (3 levels), create/edit/delete
- **Order Management** – View all orders, update status (placed → confirmed → shipped → out for delivery → delivered), cancel orders
- **Customer Management** – View registered customers
- **Inventory Management** – Stock status cards (Low/Medium/High), category filters, size-wise stock, low-stock alerts

## Project Folder Structure

```
shopzosh-frontend/
├── public/
│   ├── assets/              # Product images organized by category
│   ├── index.html
│   └── manifest.json
├── src/
│   ├── components/
│   │   ├── Auth/            # Admin route guards
│   │   ├── Cart/            # Cart components
│   │   ├── Checkout/        # Checkout flow
│   │   ├── Footer/          # Site footer with social links & service features
│   │   ├── HomeSectionCarousel/
│   │   ├── Navigation/      # Header, search bar, user menu
│   │   ├── Order/           # Order cards, details
│   │   ├── Payment/         # Payment success
│   │   ├── Product/         # Product cards, listing
│   │   ├── ProductDetails/  # Product detail page, reviews
│   │   └── Wishlist/        # Wishlist components
│   ├── pages/
│   │   ├── Admin/           # Admin dashboard, management pages
│   │   ├── Company/         # About, Contact, Stores
│   │   ├── Information/     # Policy pages
│   │   ├── Profile/         # User profile
│   │   ├── Search/          # Search results
│   │   ├── Wishlist/
│   │   └── homePage/        # Home page sections
│   ├── Redux/               # Redux store configuration
│   ├── State/               # Redux slices (Cart, Product, Payment, Order)
│   ├── Routers/             # Route definitions
│   ├── utils/               # Helper functions (pricing, images)
│   ├── Data/                # Static category/product data
│   ├── config/              # API configuration
│   ├── App.js               # Root component
│   ├── index.css            # Global styles (Tailwind)
│   └── index.js             # Entry point
├── package.json
├── tailwind.config.js
└── .gitignore
```

## Installation & Startup

### Prerequisites
- Node.js 18+ and npm 9+
- Backend running on `http://localhost:5454` ([Backend Repo](https://github.com/shindeshrutik2005/shopzosh-backend))

### Steps

```bash
# Clone the repository
git clone https://github.com/shindeshrutik2005/shopzosh-frontend.git
cd shopzosh-frontend

# Install dependencies
npm install

# Start development server (runs on http://localhost:3001)
npm start
```

### Available Scripts

| Command | Description |
|---------|-------------|
| `npm start` | Start development server on port 3001 |
| `npm run build` | Create production build in `build/` |
| `npm test` | Run test suite (35 tests) |
| `npm run eject` | Eject from CRA (one-way) |

## Backend Integration

The frontend communicates with the backend via REST API. The API base URL is configured in `src/config/apiConfig.js` and defaults to `http://localhost:5454/api`.

**Key API endpoints used:**
- `GET /api/products` – Product listing with filters
- `GET /api/products/search` – Search products
- `GET /api/products/{id}` – Product details
- `POST /auth/signup` / `POST /auth/signin` – Authentication
- `GET /api/cart` / `POST /api/cart/add` – Cart operations
- `POST /api/orders/create/{addressId}` – Create order
- `POST /api/payments/{orderId}` – Create Razorpay payment link
- `GET /api/admin/*` – Admin endpoints (require ADMIN role)

## Backend Repository

**GitHub:** https://github.com/shindeshrutik2005/shopzosh-backend

The backend provides:
- Spring Boot 4.0 / Java 17 REST API
- MySQL database with JPA/Hibernate
- JWT authentication & role-based authorization
- Product, Cart, Order, Payment, Inventory management
- Razorpay payment integration

## Screenshots

*Add screenshots here when available. Place images in `public/screenshots/` and reference them like:*

```
![Home Page](public/screenshots/home.png)
![Product Details](public/screenshots/product-details.png)
![Admin Dashboard](public/screenshots/admin-dashboard.png)
```

---

**License:** MIT