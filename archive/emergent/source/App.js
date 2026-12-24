import { useEffect } from "react";
import "@/App.css";
import { BrowserRouter, Routes, Route, useLocation, Outlet } from "react-router-dom";
import { SignIn, SignUp } from "@clerk/react";
import { Toaster } from "./components/ui/sonner";
import ClerkAuthProvider from "@/components/auth/ClerkAuthProvider";
import { CartProvider } from "./lib/cart";
import Header from "./components/layout/Header";
import Footer from "./components/layout/Footer";
import Home from "./pages/Home";
import Consultancy from "./pages/Consultancy";
import DigitalMarketing from "./pages/DigitalMarketing";
import BuildSolution from "./pages/BuildSolution";
import Assessment from "./pages/Assessment";
import Report from "./pages/Report";
import HRWorkforce from "./pages/HRWorkforce";
import Training from "./pages/Training";
import CourseDetail from "./pages/CourseDetail";
import LuxuryAdvisory from "./pages/LuxuryAdvisory";
import Shop from "./pages/Shop";
import ProductDetail from "./pages/ProductDetail";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Insights from "./pages/Insights";
import ArticleDetail from "./pages/ArticleDetail";
import Contact from "./pages/Contact";
import Account from "./pages/Account";
import NotFound from "./pages/NotFound";
import AdminLayout from "./pages/admin/AdminLayout";
import AdminDashboard from "./pages/admin/Dashboard";
import AdminLeads from "./pages/admin/Leads";
import AdminCourses from "./pages/admin/Courses";
import AdminJobs from "./pages/admin/Jobs";
import AdminProducts from "./pages/admin/Products";
import AdminOrders from "./pages/admin/Orders";
import AdminAssessments from "./pages/admin/Assessments";
import AdminUsers from "./pages/admin/Users";

function ScrollManager() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "smooth" }), 120);
    } else window.scrollTo(0, 0);
  }, [pathname, hash]);
  return null;
}

function SiteLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1"><Outlet /></main>
      <Footer />
    </div>
  );
}

function AuthPage({ children }) {
  return (
    <div className="grid min-h-[80vh] lg:grid-cols-2">
      <div className="relative hidden overflow-hidden lg:flex">
        <img src="/img/himalayan-basalt.png" alt="" className="absolute inset-0 h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-brand-dark/90 via-brand-dark/30 to-transparent" />
        <div className="relative mt-auto p-12 text-white">
          <div className="eyebrow !text-brand-accent">Spa Connect Nepal</div>
          <h2 className="mt-3 max-w-md font-serif text-4xl leading-tight">Your integrated partner for wellness business growth.</h2>
        </div>
      </div>
      <div className="flex items-center justify-center px-4 py-12">{children}</div>
    </div>
  );
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ClerkAuthProvider>
          <CartProvider>
            <ScrollManager />
            <Toaster position="top-center" richColors />
            <Routes>
              <Route element={<SiteLayout />}>
                <Route path="/" element={<Home />} />
                <Route path="/consultancy" element={<Consultancy />} />
                <Route path="/digital-marketing" element={<DigitalMarketing />} />
                <Route path="/digital-marketing/build" element={<BuildSolution />} />
                <Route path="/assessment" element={<Assessment />} />
                <Route path="/report/:id" element={<Report />} />
                <Route path="/hr-workforce" element={<HRWorkforce />} />
                <Route path="/training" element={<Training />} />
                <Route path="/training/:slug" element={<CourseDetail />} />
                <Route path="/luxury-advisory" element={<LuxuryAdvisory />} />
                <Route path="/shop" element={<Shop />} />
                <Route path="/shop/:slug" element={<ProductDetail />} />
                <Route path="/cart" element={<Cart />} />
                <Route path="/checkout" element={<Checkout />} />
                <Route path="/insights" element={<Insights />} />
                <Route path="/insights/:slug" element={<ArticleDetail />} />
                <Route path="/contact" element={<Contact />} />
                <Route path="/account" element={<Account />} />
                <Route path="/sign-in/*" element={<AuthPage><SignIn routing="path" path="/sign-in" signUpUrl="/sign-up" withSignUp /></AuthPage>} />
                <Route path="/sign-up/*" element={<AuthPage><SignUp routing="path" path="/sign-up" signInUrl="/sign-in" /></AuthPage>} />
                <Route path="*" element={<NotFound />} />
              </Route>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<AdminDashboard />} />
                <Route path="leads" element={<AdminLeads />} />
                <Route path="assessments" element={<AdminAssessments />} />
                <Route path="courses" element={<AdminCourses />} />
                <Route path="jobs" element={<AdminJobs />} />
                <Route path="products" element={<AdminProducts />} />
                <Route path="orders" element={<AdminOrders />} />
                <Route path="users" element={<AdminUsers />} />
              </Route>
            </Routes>
          </CartProvider>
        </ClerkAuthProvider>
      </BrowserRouter>
    </div>
  );
}

export default App;
