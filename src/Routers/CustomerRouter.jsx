import React from 'react';
import { Route, Routes, useLocation } from 'react-router-dom';
import HomePage from '../customer/pages/homePage/homePage';
import Cart from '../customer/components/Cart/Cart';
import Navigation from '../customer/components/Navigation/Navigation';
import Footer from '../customer/components/Footer/Footer';
import Product from '../customer/components/Product/Product';
import ProductDetails from '../customer/components/ProductDetails/ProductDetails';
import Checkout from '../customer/components/Checkout/Checkout';
import Order from '../customer/components/Order/Order';
import OrderDetails from '../customer/components/Order/OrderDetails';
import Wishlist from '../customer/pages/Wishlist/Wishlist';
import Search from '../customer/pages/Search/Search';
import Company from '../customer/pages/Company/Company';
import Stores from '../customer/pages/Stores/Stores';
import About from '../customer/pages/About/About';
import NotFound from '../customer/pages/NotFound/NotFound';
import Information from '../customer/pages/Information/Information';
import Profile from '../customer/pages/Profile/Profile';
import PaymentSuccess from '../customer/components/Payment/PaymentSuccess';
import Dashboard from '../customer/pages/Admin/Dashboard';
import AdminLogin from '../customer/pages/Admin/AdminLogin';
import AdminRouteGuard from '../customer/components/Auth/AdminRouteGuard';
import ProductsManagement from '../customer/pages/Admin/ProductsManagement';
import CategoriesManagement from '../customer/pages/Admin/CategoriesManagement';
import OrdersManagement from '../customer/pages/Admin/OrdersManagement';
import CustomersManagement from '../customer/pages/Admin/CustomersManagement';
import InventoryManagement from '../customer/pages/Admin/InventoryManagement';

export default function CustomerRouter() {
  const location = useLocation();
  const isAdminRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  return (
    <div>
      {!isAdminRoute && <Navigation />}
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/search" element={<Search />} />
        <Route path="/company" element={<Company />} />
        <Route path="/stores" element={<Stores />} />
        <Route path="/about" element={<About />} />
        <Route path="/information/:page" element={<Information />} />
        <Route path="/checkout" element={<Checkout />} />
        <Route path="/payment/:orderId" element={<PaymentSuccess />} />
        <Route path="/account/profile" element={<Profile />} />
        <Route path="/account/order" element={<Order />} />
        <Route path="/account/order/:orderId" element={<OrderDetails />} />
        <Route path="/:levelOne/:levelTwo/:levelThree/:productId" element={<ProductDetails />} />
        <Route path="/:levelOne/:levelTwo/:levelThree" element={<Product />} />
        <Route path="/product/:productId" element={<ProductDetails />} />
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminRouteGuard><Dashboard /></AdminRouteGuard>} />
        <Route path="/admin/dashboard" element={<AdminRouteGuard><Dashboard /></AdminRouteGuard>} />
        <Route path="/admin/products" element={<AdminRouteGuard><ProductsManagement /></AdminRouteGuard>} />
        <Route path="/admin/categories" element={<AdminRouteGuard><CategoriesManagement /></AdminRouteGuard>} />
        <Route path="/admin/orders" element={<AdminRouteGuard><OrdersManagement /></AdminRouteGuard>} />
        <Route path="/admin/customers" element={<AdminRouteGuard><CustomersManagement /></AdminRouteGuard>} />
        <Route path="/admin/inventory" element={<AdminRouteGuard><InventoryManagement /></AdminRouteGuard>} />
      </Routes>
      {!isAdminRoute && <Footer />}
    </div>
  );
}
