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
import Information from '../customer/pages/Information/Information';
import Profile from '../customer/pages/Profile/Profile';
import PaymentSuccess from '../customer/components/Payment/PaymentSuccess';
import TryBag from '../customer/pages/TryBag/TryBag';
import TrialCheckout from '../customer/pages/TrialCheckout/TrialCheckout';
import TrialPayment from '../customer/pages/TrialPayment/TrialPayment';
import TrialSuccess from '../customer/pages/TrialSuccess/TrialSuccess';
import MyTrials from '../customer/pages/MyTrials/MyTrials';
import AdminDashboard from '../customer/pages/Admin/AdminDashboard';
import AdminLogin from '../customer/pages/Admin/AdminLogin';
import AdminRouteGuard from '../customer/components/Auth/AdminRouteGuard';
import ProductsManagement from '../customer/pages/Admin/ProductsManagement';
import CategoriesManagement from '../customer/pages/Admin/CategoriesManagement';
import OrdersManagement from '../customer/pages/Admin/OrdersManagement';
import CustomersManagement from '../customer/pages/Admin/CustomersManagement';
import InventoryManagement from '../customer/pages/Admin/InventoryManagement';
import TryAndBuyManagement from '../customer/pages/Admin/TryAndBuyManagement';
import { OrderNotificationProvider } from '../context/OrderNotificationContext';
import { TrialNotificationProvider } from '../context/TrialNotificationContext';
import { TryBagProvider } from '../context/TryBagContext';
import ZoshieChatbot from '../components/Chatbot/ZoshieChatbot';
import ScrollManager from './ScrollManager';

function AdminRoutes() {
  return (
    <OrderNotificationProvider>
      <TrialNotificationProvider>
        <Routes>
          <Route path="/" element={<AdminRouteGuard><AdminDashboard /></AdminRouteGuard>} />
          <Route path="dashboard" element={<AdminRouteGuard><AdminDashboard /></AdminRouteGuard>} />
          <Route path="products" element={<AdminRouteGuard><ProductsManagement /></AdminRouteGuard>} />
          <Route path="categories" element={<AdminRouteGuard><CategoriesManagement /></AdminRouteGuard>} />
          <Route path="orders" element={<AdminRouteGuard><OrdersManagement /></AdminRouteGuard>} />
          <Route path="customers" element={<AdminRouteGuard><CustomersManagement /></AdminRouteGuard>} />
          <Route path="inventory" element={<AdminRouteGuard><InventoryManagement /></AdminRouteGuard>} />
          <Route path="try-and-buy" element={<AdminRouteGuard><TryAndBuyManagement /></AdminRouteGuard>} />
        </Routes>
      </TrialNotificationProvider>
    </OrderNotificationProvider>
  );
}

export default function CustomerRouter() {
  const location = useLocation();
  const isAdminRoute = location.pathname === '/admin' || location.pathname.startsWith('/admin/');

  return (
    <TryBagProvider>
      <ScrollManager />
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
          <Route path="/try-and-buy" element={<TryBag />} />
          <Route path="/trial/checkout" element={<TrialCheckout />} />
          <Route path="/trial/payment/:trialId" element={<TrialPayment />} />
          <Route path="/trial/success/:trialId" element={<TrialSuccess />} />
          <Route path="/my-trials" element={<MyTrials />} />
          <Route path="/:levelOne/:levelTwo/:levelThree/:productId" element={<ProductDetails />} />
          <Route path="/:levelOne/:levelTwo/:levelThree" element={<Product />} />
          <Route path="/product/:productId" element={<ProductDetails />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/admin/*" element={<AdminRoutes />} />
        </Routes>
        {!isAdminRoute && <Footer />}
        {!isAdminRoute && <ZoshieChatbot />}
      </div>
    </TryBagProvider>
  );
}