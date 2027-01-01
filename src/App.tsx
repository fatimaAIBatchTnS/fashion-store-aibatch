import { StoreProvider, useStore } from './context/StoreContext.tsx';
import { Navbar } from './components/Navbar.tsx';
import { Footer } from './components/Footer.tsx';
import { CartDrawer } from './components/CartDrawer.tsx';
import { QuickViewModal } from './components/QuickViewModal.tsx';
import { HomePage } from './pages/HomePage.tsx';
import { ShopPage } from './pages/ShopPage.tsx';
import { CollectionsPage } from './pages/CollectionsPage.tsx';
import { ProductDetailsPage } from './pages/ProductDetailsPage.tsx';
import { CheckoutPage } from './pages/CheckoutPage.tsx';
import { OrderConfirmationPage } from './pages/OrderConfirmationPage.tsx';
import { AboutPage } from './pages/AboutPage.tsx';
import { ContactPage } from './pages/ContactPage.tsx';
import { AccountPage } from './pages/AccountPage.tsx';

function StorefrontShell() {
  const { route, toast } = useStore();

  const renderPage = () => {
    switch (route.page) {
      case 'home':
        return <HomePage />;
      case 'shop':
        return (
          <ShopPage
            initialCategory={route.category}
            initialFilter={route.filter}
            initialSearch={route.search}
          />
        );
      case 'collections':
        return <CollectionsPage />;
      case 'product':
        return <ProductDetailsPage slug={route.slug} />;
      case 'checkout':
        return <CheckoutPage />;
      case 'order-confirmation':
        return <OrderConfirmationPage orderId={route.orderId} />;
      case 'about':
        return <AboutPage />;
      case 'contact':
        return <ContactPage />;
      case 'account':
        return <AccountPage />;
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#FAF8F5] text-[#141312]">
      <Navbar />
      <main className="flex-1">{renderPage()}</main>
      <Footer />

      <CartDrawer />
      <QuickViewModal />

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 bg-[#141312] px-5 py-3 text-xs tracking-[0.04em] text-[#FAF8F5] shadow-lg"
        >
          {toast.message}
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <StoreProvider>
      <StorefrontShell />
    </StoreProvider>
  );
}
