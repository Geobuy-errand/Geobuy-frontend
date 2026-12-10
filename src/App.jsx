import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import SessionRestore from "./components/routes/SessionRestore";
import { Toaster } from "react-hot-toast";
import Layout from "./components/layout/Layout";
import DashboardLayout from "./components/layout/DashboardLayout";

// Public Pages
import Home from "./pages/Home";
import About from "./pages/About";
import Services from "./pages/Services";
import BecomeProvider from "./pages/BecomeProvider";
import Pricing from "./pages/Pricing";
import FAQ from "./pages/FAQ";
import Contact from "./pages/Contact";
import Login from "./pages/Login";
import RegisterCustomer from "./pages/RegisterCustomer";
import RegisterProvider from "./pages/RegisterProvider";
import PrivacyPolicy from "./pages/PrivacyPolicy";
import Terms from "./pages/Terms";
import NotFound from "./pages/NotFound";
import BookErrand from "./pages/customer/BookErrand";
import FindServices from "./pages/customer/FindServices";

// Customer Dashboard
import CustomerDashboard from "./pages/customer/CustomerDashboard";
import CreateBooking from "./pages/customer/CreateBooking";
import BookingHistory from "./pages/customer/BookingHistory";
import BookingDetails from "./pages/customer/BookingDetails";
import CustomerMessages from "./pages/customer/CustomerMessages";
import CustomerNotifications from "./pages/customer/CustomerNotification";
import CustomerProfile from "./pages/customer/CustomerProfile";
import CustomerSettings from "./pages/customer/Settings";
import CustomerPayments from "./pages/customer/CustomerPayments";
import CustomerReviews from "./pages/customer/CustomerReviews";
import CustomerHelp from "./pages/customer/CustomerHelp";
import QuoteComparison from "./pages/customer/QuoteComparison";
import ServiceRequestDetail from "./pages/customer/ServiceRequestDetail";
import ErrandTracking from "./pages/customer/ErrandTracking";

// Provider Dashboard
import ProviderDashboard from "./pages/provider/ProviderDashboard";
import AvailableJobs from "./pages/provider/AvailableJobs";
import AcceptedJobs from "./pages/provider/AcceptedJobs";
import JobDetails from "./pages/provider/JobDetails";
import ProviderMessages from "./pages/provider/ProviderMessages";
import ProviderNotifications from "./pages/provider/ProviderNotification";
import ProviderProfile from "./pages/provider/ProviderProfile";
import ProviderSettings from "./pages/provider/ProviderSettings";
import ProviderReviews from "./pages/provider/ProviderReviews";
import EarningsPage from "./components/payouts/EarningsPage";
import ProviderAvailability from "./pages/provider/ProviderAvailability";
import ProviderVerification from "./pages/provider/ProviderVerification";

// Admin Dashboard
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminUsers from "./pages/admin/AdminUsers";
import AdminProviders from "./pages/admin/AdminProviders";
import AdminBookings from "./pages/admin/AdminBookings";
import AdminPayments from "./pages/admin/AdminPayments";
import AdminReviews from "./pages/admin/AdminReviews";
import AdminSupport from "./pages/admin/AdminSupport";
import AdminReports from "./pages/admin/AdminReports";
import AdminAnalytics from "./pages/admin/AdminAnalytics";
import AdminBusinessSettings from "./pages/admin/AdminBusinessSettings";
import AdminPayouts from "./pages/admin/AdminPayouts";
import AdminVerificationQueue from "./pages/admin/AdminVerificationQueue";
import ServiceProvidersManagement from "./pages/admin/ServiceProvidersManagement";
import ServiceDefinitions from "./pages/admin/ServiceDefinitions";

import ProtectedRoute from "./components/routes/ProtectedRoute";
import AdminLogin from "./pages/AdminLogin";
import ChatSupport from "./components/chat/ChatSupport";
import ChatEscalation from "./pages/admin/ChatEscalation";
import ChatbotWidget from "./components/chat/ChatbotWidget";
import Subscription from "./pages/Subscription";
import SubscriptionSuccess from "./pages/SubscriptionSuccess";
import PaymentResult from "./pages/PaymentResult";
import AdminSubscriptions from "./pages/admin/AdminSubscription";
import SubscriptionPlans from "./pages/admin/SubscriptionPlan";
import ErrandRunnerDashboard from "./pages/errand-runner/ErrandRunnerDashboard";
import ErrandAvailableJobs from "./pages/errand-runner/ErrandAvailableJobs";
import ErrandAcceptedJobs from "./pages/errand-runner/ErrandAcceptedJobs";
import ErrandJobDetails from "./pages/errand-runner/ErrandJobDetails";
import ErrandVerification from "./pages/errand-runner/ErrandVerification";
import ErrandAvailability from "./pages/errand-runner/ErrandAvailability";
import ErrandProfile from "./pages/errand-runner/ErrandProfile";
import ErrandSettings from "./pages/errand-runner/ErrandSettings";
import RegisterErrandRunner from "./pages/RegisterErrandRunner";
import ErrandRunnerMessages from "./pages/errand-runner/ErrandMessages";
import ErrandRunnerReviews from "./pages/errand-runner/ErrandReviews";
import ServiceCategories from "./pages/admin/ServiceCategories";
import AdminConnections from "./pages/admin/AdminConnections";
import Connect from "./pages/customer/Connect";
import CustomerConnections from "./pages/customer/CustomerConnections";
import ConnectLanding from "./pages/ConnectLanding";
import ConnectDashboard from "./pages/customer/ConnectDashboard";
import AdminConnectionPosts from "./pages/admin/AdminConnectionPosts";
import ServiceHistory from "./pages/customer/ServiceHistory";


function App() {
  return (
    <BrowserRouter>
      <SessionRestore />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: "#fff",
            color: "#1A1A1A",
            borderRadius: "12px",
            padding: "16px",
            boxShadow: "0 8px 30px rgba(0,0,0,0.12)",
          },
        }}
      />
      <ChatbotWidget />
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<Layout />}>
          <Route index element={<Home />} />
          <Route path="about" element={<About />} />
          <Route path="services" element={<Services />} />
          <Route path="become-provider" element={<BecomeProvider />} />
          <Route path="pricing" element={<Pricing />} />
          <Route path="faq" element={<FAQ />} />
          <Route path="contact" element={<Contact />} />
          <Route path="login" element={<Login />} />
          <Route path="admin/login" element={<AdminLogin />} />
          <Route path="register/customer" element={<RegisterCustomer />} />
          <Route path="register/provider" element={<RegisterProvider />} />
          <Route
            path="register/errand-runner"
            element={<RegisterErrandRunner />}
          />
          <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="terms" element={<Terms />} />
          <Route path="book-errand" element={<BookErrand />} />
          <Route path="find-services" element={<FindServices />} />
          <Route path="/connect" element={<ConnectLanding />} />
        </Route>

        {/* Customer Routes */}
        <Route
          path="/customer"
          element={
            <ProtectedRoute allowedRoles={["customer"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<CustomerDashboard />} />
          <Route path="dashboard" element={<CustomerDashboard />} />
          <Route path="connect-dashboard" element={<ConnectDashboard />} />
          <Route path="create-errand" element={<CreateBooking />} />
          <Route path="bookings" element={<BookingHistory />} />
          <Route path="booking/:id" element={<BookingDetails />} />
          <Route path="messages" element={<CustomerMessages />} />
          <Route path="notifications" element={<CustomerNotifications />} />
          <Route path="profile" element={<CustomerProfile />} />
          <Route path="settings" element={<CustomerSettings />} />
          <Route path="payments" element={<CustomerPayments />} />
          <Route path="reviews" element={<CustomerReviews />} />
          <Route path="help" element={<CustomerHelp />} />
          <Route path="errand/:id" element={<ErrandTracking />} />
          <Route path="connect" element={<Connect />} />
          <Route path="connections" element={<ConnectDashboard />} />
          {/* <Route path="connections" element={<CustomerConnections />} /> */}
          <Route
            path="service-request/:id"
            element={<ServiceRequestDetail />}
          />
          <Route
            path="service-history"
            element={<ServiceHistory />}
          />
          <Route path="quote-comparison/:id" element={<QuoteComparison />} />
          <Route path="/customer/chat-support" element={<ChatSupport />} />
        </Route>

        {/* Provider Routes */}
        <Route
          path="/provider"
          element={
            <ProtectedRoute allowedRoles={["provider"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ProviderDashboard />} />
          <Route path="dashboard" element={<ProviderDashboard />} />
          <Route path="available-jobs" element={<AvailableJobs />} />
          <Route path="accepted-jobs" element={<AcceptedJobs />} />
          <Route path="job/:id" element={<JobDetails />} />
          <Route path="messages" element={<ProviderMessages />} />
          <Route path="notifications" element={<ProviderNotifications />} />
          <Route path="profile" element={<ProviderProfile />} />
          <Route path="settings" element={<ProviderSettings />} />
          <Route path="reviews" element={<ProviderReviews />} />
          <Route path="earnings" element={<EarningsPage />} />
          <Route path="wallet" element={<Navigate to="/provider/earnings" replace />} />
          <Route path="withdrawals" element={<Navigate to="/provider/earnings" replace />} />
          <Route path="availability" element={<ProviderAvailability />} />
          <Route path="verification" element={<ProviderVerification />} />
          <Route path="/provider/chat-support" element={<ChatSupport />} />
        </Route>

        <Route
          path="/errand-runner"
          element={
            <ProtectedRoute allowedRoles={["errand_runner"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<ErrandRunnerDashboard />} />
          <Route path="dashboard" element={<ErrandRunnerDashboard />} />
          <Route path="available-jobs" element={<ErrandAvailableJobs />} />
          <Route path="accepted-jobs" element={<ErrandAcceptedJobs />} />
          <Route path="verification" element={<ErrandVerification />} />
          <Route path="job/:id" element={<ErrandJobDetails />} />
          <Route path="earnings" element={<EarningsPage />} />
          <Route path="wallet" element={<Navigate to="/errand-runner/earnings" replace />} />
          <Route path="withdrawals" element={<Navigate to="/errand-runner/earnings" replace />} />
          <Route path="availability" element={<ErrandAvailability />} />
          <Route path="profile" element={<ErrandProfile />} />
          <Route path="settings" element={<ErrandSettings />} />
          <Route path="messages" element={<ErrandRunnerMessages />} />
          <Route path="reviews" element={<ErrandRunnerReviews />} />
        </Route>

        {/* Admin Routes */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRoles={["admin"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<AdminDashboard />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="providers" element={<AdminProviders />} />
          <Route path="bookings" element={<AdminBookings />} />
          <Route path="payments" element={<AdminPayments />} />
          <Route path="payouts" element={<AdminPayouts />} />
          <Route path="withdrawals" element={<Navigate to="/admin/payouts" replace />} />
          <Route path="reviews" element={<AdminReviews />} />
          <Route path="support" element={<AdminSupport />} />
          <Route path="reports" element={<AdminReports />} />
          <Route path="analytics" element={<AdminAnalytics />} />
          {/* Real, saved settings (UK + Nigeria pricing). The old AdminSettings page only simulated saving. */}
          <Route path="settings" element={<AdminBusinessSettings />} />
          <Route path="business-settings" element={<AdminBusinessSettings />} />
          <Route path="verification" element={<AdminVerificationQueue />} />
          <Route path="chat-support" element={<ChatSupport />} />
          <Route path="categories" element={<ServiceCategories />} />
          <Route path="chat-escalation" element={<ChatEscalation />} />
          <Route path="subscriptions" element={<AdminSubscriptions />} />
          <Route path="subscription-plans" element={<SubscriptionPlans />} />
          <Route path="service-definitions" element={<ServiceDefinitions />} />
          <Route path="service-providers" element={<ServiceProvidersManagement />} />
          <Route path="connections" element={<AdminConnections />} />
          <Route path="connection-posts" element={<AdminConnectionPosts />} />
        </Route>
        <Route
          path="customer/subscriptions"
          element={
            <ProtectedRoute allowedRoles={["customer", "provider"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Subscription />} />
          <Route path="success" element={<SubscriptionSuccess />} />
          <Route path="cancel" element={<Subscription />} />
        </Route>
        <Route
          path="provider/subscriptions"
          element={
            <ProtectedRoute allowedRoles={["customer", "provider"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Subscription />} />
          <Route path="success" element={<SubscriptionSuccess />} />
          <Route path="cancel" element={<Subscription />} />
        </Route>
        {/* Every payment (Paystack / Stripe) returns here */}
        <Route
          path="payment"
          element={
            <ProtectedRoute allowedRoles={["customer", "provider", "errand_runner"]}>
              <DashboardLayout />
            </ProtectedRoute>
          }
        >
          <Route path="result" element={<PaymentResult />} />
        </Route>
        {/* 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
