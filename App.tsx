import React, { Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Routes, Route, Navigate, BrowserRouter, useLocation } from 'react-router-dom';
import { categoryPages, getCatalogCategoryPages } from './utils/categorySeo.js';
import { getCatalogCategoryRows } from './services/backend';
import { ThemeProvider } from './context/ThemeContext';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { useCart } from './context/CartContext';
import { useAuth } from './context/AuthContext';
import { Header } from './components/Header';
import { CartDrawer } from './components/CartDrawer';
import { AuthModalProvider } from './context/AuthModalContext';
import { SiteFooter } from './components/SiteFooter';
import { ChristmasSnowfall } from './components/ChristmasSnowfall';
import { FloatingContactRail } from './components/FloatingContactRail';
import { LoadingFallback } from './components/LoadingFallback';
import { CartRecoverySync } from './components/CartReminder';
import { preloadVisitorGeo, pushPageView } from './services/analytics';
import { removePageScopedJsonLd, removeProductSocialMetadata, setCollectionPageJsonLd, setHomepageJsonLd, setSeoMetadata } from './services/seo';

// ✅ META PIXEL

const Home = React.lazy(() => import('./pages/Home').then(module => ({ default: module.Home })));
const Shop = React.lazy(() => import('./pages/Shop').then(module => ({ default: module.Shop })));
const SmartBands = React.lazy(() => import('./pages/SmartBands').then(module => ({ default: module.SmartBands })));
const SmartRings = React.lazy(() => import('./pages/SmartRings').then(module => ({ default: module.SmartRings })));
const SmartFans = React.lazy(() => import('./pages/SmartFans').then(module => ({ default: module.SmartFans })));
const GiftingStore = React.lazy(() => import('./pages/GiftingStore').then(module => ({ default: module.GiftingStore })));
const NewArrivals = React.lazy(() => import('./pages/NewArrivals').then(module => ({ default: module.NewArrivals })));
const BestSellers = React.lazy(() => import('./pages/BestSellers').then(module => ({ default: module.BestSellers })));
const Cart = React.lazy(() => import('./pages/Cart').then(module => ({ default: module.Cart })));
const Checkout = React.lazy(() => import('./pages/Checkout').then(module => ({ default: module.Checkout })));
const VerifyPhone = React.lazy(() => import('./pages/VerifyPhone').then(module => ({ default: module.VerifyPhone })));
const Payment = React.lazy(() => import('./pages/Payment').then(module => ({ default: module.Payment })));
const Profile = React.lazy(() => import('./pages/Profile').then(module => ({ default: module.Profile })));
const OrderSuccess = React.lazy(() => import('./pages/OrderSuccess').then(module => ({ default: module.OrderSuccess })));
const TrackOrder = React.lazy(() => import('./pages/TrackOrder').then(module => ({ default: module.TrackOrder })));
const WarrantyRegistration = React.lazy(() => import('./pages/WarrantyRegistration').then(module => ({ default: module.WarrantyRegistration })));
const Complaint = React.lazy(() => import('./pages/Complaint').then(module => ({ default: module.Complaint })));
const ProductDetail = React.lazy(() => import('./pages/ProductDetail').then(module => ({ default: module.ProductDetail })));
const SupportAssistant = React.lazy(() => import('./components/SupportAssistant').then(module => ({ default: module.SupportAssistant })));
const AdminDashboard = React.lazy(() => import('./pages/AdminDashboard').then(module => ({ default: module.AdminDashboard })));
const AdminEditProductPage = React.lazy(() => import('./pages/AdminEditProductPage').then(module => ({ default: module.AdminEditProductPage })));
const Login = React.lazy(() => import('./pages/Login').then(module => ({ default: module.Login })));
const Signup = React.lazy(() => import('./pages/Signup').then(module => ({ default: module.Signup })));
const InfoPage = React.lazy(() => import('./pages/InfoPage').then(module => ({ default: module.InfoPage })));
const OurStory = React.lazy(() => import('./pages/OurStory').then(module => ({ default: module.OurStory })));
const BlogPostPage = React.lazy(() => import('./pages/BlogPostPage').then(module => ({ default: module.BlogPostPage })));
const AiSmartBandBlogPage = React.lazy(() => import('./pages/AiSmartBandBlogPage').then(module => ({ default: module.AiSmartBandBlogPage })));
const FanPriceGuidePage = React.lazy(() => import('./pages/FanPriceGuidePage').then(module => ({ default: module.FanPriceGuidePage })));
const OfferPage = React.lazy(() => import('./pages/OfferPage').then(module => ({ default: module.OfferPage })));
const DeleteAccount = React.lazy(() => import('./pages/DeleteAccount').then(module => ({ default: module.DeleteAccount })));
const PrivacyPolicySection = React.lazy(() => import('./pages/PrivacyPolicySection').then(module => ({ default: module.PrivacyPolicySection })));

const runAfterPageSettles = (work: () => void, timeout = 8000): (() => void) => {
  if (typeof window === 'undefined') return () => {};

  let cleanup = () => {};
  const timeoutId = window.setTimeout(() => {
    const requestIdle = (window as Window & {
      requestIdleCallback?: (callback: () => void, options?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    }).requestIdleCallback;
    const cancelIdle = (window as Window & {
      cancelIdleCallback?: (id: number) => void;
    }).cancelIdleCallback;

    if (requestIdle) {
      const idleId = requestIdle(work, { timeout: 2500 });
      cleanup = () => cancelIdle?.(idleId);
      return;
    }

    const fallbackId = window.setTimeout(work, 1200);
    cleanup = () => window.clearTimeout(fallbackId);
  }, timeout);

  return () => {
    window.clearTimeout(timeoutId);
    cleanup();
  };
};

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const RouteSnowfall: React.FC = () => {
  const { pathname } = useLocation();
  const isJournalRoute = pathname === '/blog' || pathname.startsWith('/blog/');
  const isProductRoute = pathname.startsWith('/product/');
  return pathname === '/' || isJournalRoute || isProductRoute ? null : <ChristmasSnowfall />;
};

// ✅ Fires PageView on every route change
const getRouteSeo = (pathname: string) => {
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  if (cleanPath.startsWith('/product/')) return null;

  const routeSeo: Record<string, { title: string; description: string; robots?: string }> = {
    '/': {
      title: 'Smart Bands & Fitness Trackers Online India | TheFutureX',
      description: 'Buy smart bands, fitness trackers, smart rings & bladeless fans online in India. Heart rate, sleep & health tracking with the TheFutureX SmartWear app.',
    },
    '/smart-bands': {
      title: 'Smart Bands',
 description: 'Explore TheFutureX smart bands for activity tracking, everyday insights and connected living.',
    },
    '/smart-rings': {
      title: 'The FutureX Smart Rings',
      description: 'Explore TheFutureX smart rings for compact wellness tracking, modern style, and everyday comfort.',
    },
    '/bladeless-fan': {
      title: 'The FutureX Bladeless Fans',
      description: 'Shop TheFutureX bladeless fans built for connected comfort, energy-conscious cooling, and modern homes.',
    },
    '/gifting-store': {
      title: 'Gifts',
      description: 'Shop premium TheFutureX technology gifts for wellness, style, fitness, and smarter homes.',
    },
    '/shop': {
      title: 'Shop All Products',
 description: 'Browse all TheFutureX smart wearables, smart fans and monitoring products.',
    },
    '/shop/all': {
      title: 'Shop All Products',
 description: 'Browse all TheFutureX smart wearables, smart fans and monitoring products.',
    },
    '/new-arrivals': {
      title: 'New Arrivals',
      description: 'Shop the latest TheFutureX smart bands, rings, fans, and monitoring products.',
    },
    '/best-sellers': {
      title: 'Best Sellers',
      description: 'Shop popular TheFutureX smart bands, rings, fans, and monitoring products.',
    },
    '/cart': {
      title: 'Shopping Cart',
      description: 'Review your selected TheFutureX products before checkout.',
      robots: 'noindex, follow',
    },
    '/checkout': {
      title: 'Checkout',
      description: 'Complete your TheFutureX order securely.',
      robots: 'noindex, follow',
    },
    '/verify-phone': {
      title: 'Verify Phone',
      description: 'Verify your phone number to continue your TheFutureX order.',
      robots: 'noindex, follow',
    },
    '/payment': {
      title: 'Payment',
      description: 'Complete payment for your TheFutureX order.',
      robots: 'noindex, follow',
    },
    '/order-success': {
      title: 'Order Success',
      description: 'Your TheFutureX order confirmation.',
      robots: 'noindex, follow',
    },
    '/track-order': {
      title: 'Track Your Order',
      description: 'Track your TheFutureX order status.',
      robots: 'noindex, follow',
    },
    '/profile': {
      title: 'Profile',
      description: 'Manage your TheFutureX account profile.',
      robots: 'noindex, follow',
    },
    '/login': {
      title: 'Login',
      description: 'Sign in to your TheFutureX account.',
      robots: 'noindex, follow',
    },
    '/signup': {
      title: 'Sign Up',
      description: 'Create your TheFutureX account.',
      robots: 'noindex, follow',
    },
    '/delete-account': {
      title: 'Delete Your TheFutureX Account',
      description: 'Request deletion of your TheFutureX account and associated personal data.',
      robots: 'noindex, follow',
    },
    '/register-warranty': {
      title: 'Register Your Product Warranty',
      description: 'Register your TheFutureX product and claim 1 month extra warranty on eligible purchases.',
      robots: 'noindex, follow',
    },
    '/raise-complaint': {
      title: 'Give Feedback',
      description: 'Share TheFutureX product, order, delivery, warranty, or support feedback with proof images.',
      robots: 'noindex, follow',
    },
 '/privacy-policy-section': {
 title: 'Privacy Policy Section',
 description: 'Wellness data disclaimer for TheFutureX app and wearable integrations.',
      robots: 'noindex, follow',
    },
    '/admin': {
      title: 'Admin Dashboard',
      description: 'TheFutureX admin dashboard.',
      robots: 'noindex, nofollow',
    },
    '/admin/edit-product': {
      title: 'Edit Product',
      description: 'TheFutureX admin product editor.',
      robots: 'noindex, nofollow',
    },
  };

  if (cleanPath.startsWith('/shop/')) {
    const category = cleanPath.split('/').pop()?.replace(/-/g, ' ') || 'products';
    const label = category.replace(/\b\w/g, (char) => char.toUpperCase());
    return {
      title: `${label} Products`,
      description: `Browse ${label.toLowerCase()} from TheFutureX.`,
      path: cleanPath,
    };
  }

  if (cleanPath.startsWith('/info/')) {
    const page = cleanPath.split('/').pop()?.replace(/-/g, ' ') || 'information';
    const label = page.replace(/\b\w/g, (char) => char.toUpperCase());
    return {
      title: label,
      description: `${label} information for TheFutureX customers.`,
      path: cleanPath,
    };
  }

  return { ...(routeSeo[cleanPath] || routeSeo['/']), path: cleanPath };
};

const RouteSeo: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    const cleanPath = pathname.replace(/\/+$/, '') || '/';
    removePageScopedJsonLd();
    if (!cleanPath.startsWith('/product/')) removeProductSocialMetadata();

    const collectionPath = cleanPath === '/shop' ? '/shop/all' : cleanPath;
    const collection = Object.hasOwn(categoryPages, collectionPath.slice(1)) ? categoryPages[collectionPath.slice(1)] : null;
    const seo = collection ? { title: collection.title, description: collection.description, path: collectionPath, exactTitle: true } : getRouteSeo(pathname);
    if (!seo) return;
    setSeoMetadata(seo);

    if (cleanPath === '/') {
      setHomepageJsonLd();
      return;
    }

    const updateCollection = (page: { title: string; name: string; description: string }) => {
      setSeoMetadata({ title: page.title, description: page.description, path: collectionPath, exactTitle: true });
      setCollectionPageJsonLd({ path: collectionPath, name: page.name, description: page.description });
    };
    if (collection || cleanPath.startsWith('/shop/')) {
      if (collection) updateCollection(collection);
      let active = true;
      getCatalogCategoryRows().then((rows) => {
        const page = getCatalogCategoryPages(rows)[collectionPath.slice(1)];
        if (active && page) updateCollection(page);
      }).catch(() => {});
      return () => { active = false; };
    }
  }, [pathname]);

  return null;
};

const RouteAnalytics: React.FC = () => {
  const { pathname, search } = useLocation();

  useEffect(() => {
    pushPageView(`${pathname}${search}`, document.title);
  }, [pathname, search]);

  return null;
};

const ORDER_SOURCE_SESSION_KEY = 'tfx_order_source';

const normalizeOrderSource = (raw: string): string => {
  const value = raw.trim().toLowerCase();
  if (!value) return 'Website';
  if (value.includes('meta ads') || value.includes('meta_ad') || value.includes('metaads') || value.includes('paid social')) return 'Meta Ads';
  if (value.includes('google ads') || value.includes('google_ad') || value.includes('googleads') || value.includes('cpc') || value.includes('ppc')) return 'Google Ads';
  if (value.includes('instagram') || value === 'ig') return 'Instagram';
  if (value.includes('facebook') || value === 'fb' || value.includes('meta')) return 'Facebook';
  if (value.includes('whatsapp') || value === 'wa') return 'WhatsApp';
  if (value.includes('youtube') || value === 'yt') return 'YouTube';
  if (value.includes('google')) return 'Google';
  if (value.includes('website') || value.includes('direct')) return 'Website';
  if (value.includes('email')) return 'Email';
  return raw.trim();
};

const OrderSourceTracker: React.FC = () => {
  const location = useLocation();

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const params = new URLSearchParams(location.search);
    const utmSource = params.get('utm_source') || '';
    const utmMedium = params.get('utm_medium') || '';
    const campaignSource = params.get('campaign_source') || params.get('source') || params.get('src') || '';
    const paidSource = `${utmSource} ${utmMedium} ${campaignSource}`;
    const detectedPaidSource =
      params.has('gclid') || params.has('gbraid') || params.has('wbraid')
        ? 'Google Ads'
        : params.has('fbclid')
          ? 'Meta Ads'
          : paidSource.toLowerCase().includes('meta') || paidSource.toLowerCase().includes('facebook') || paidSource.toLowerCase().includes('instagram')
            ? normalizeOrderSource(paidSource.includes('paid') || paidSource.includes('cpc') ? 'Meta Ads' : paidSource)
            : '';
    const explicitSource =
      detectedPaidSource ||
      utmSource ||
      params.get('utm_platform') ||
      campaignSource ||
      (params.has('igshid') ? 'instagram' : '');

    if (explicitSource) {
      window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, normalizeOrderSource(explicitSource));
      return;
    }

    const existing = window.sessionStorage.getItem(ORDER_SOURCE_SESSION_KEY);
    if (existing) return;

    const referrer = document.referrer;
    if (!referrer) {
      window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Website');
      return;
    }

    try {
      const referrerHost = new URL(referrer).hostname.toLowerCase();
      if (referrerHost.includes('instagram')) {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Instagram');
      } else if (referrerHost.includes('facebook') || referrerHost.includes('fb.com')) {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Facebook');
      } else if (referrerHost.includes('whatsapp')) {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'WhatsApp');
      } else if (referrerHost.includes('youtube')) {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'YouTube');
      } else if (referrerHost.includes('google')) {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Google');
      } else if (referrerHost !== window.location.hostname) {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Referral');
      } else {
        window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Website');
      }
    } catch {
      window.sessionStorage.setItem(ORDER_SOURCE_SESSION_KEY, 'Website');
    }
  }, [location.search]);

  return null;
};

const RequireAuth: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, isAuthReady } = useAuth();
  const location = useLocation();

  if (!isAuthReady) {
    return <LoadingFallback minHeightClassName="min-h-[40vh]" />;
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  return children;
};

const RequireAdmin: React.FC<{ children: React.ReactElement }> = ({ children }) => {
  const { user, isAuthReady } = useAuth();
  const location = useLocation();

  if (!isAuthReady) {
    return <LoadingFallback minHeightClassName="min-h-[40vh]" />;
  }

  if (!user) {
    return <Navigate to={`/login?redirect=${encodeURIComponent(location.pathname)}`} replace />;
  }

  const hasAdminRole = user.role === 'admin' || user.role === 'superadmin';
  if (!hasAdminRole) {
    return <Navigate to="/" replace />;
  }

  return children;
};

const LegacyProductRedirect: React.FC = () => {
  const { pathname } = useLocation();
  const slug = pathname.split('/').filter(Boolean).pop() || '';
  return <Navigate to={slug ? `/product/${slug}` : '/shop/all'} replace />;
};

const DeferredSupportAssistant: React.FC = () => {
  const { isCartOpen } = useCart();
  const { pathname } = useLocation();
  const [shouldLoad, setShouldLoad] = useState(false);
  const shouldHideAssistant =
    isCartOpen ||
    pathname === '/cart' ||
    pathname === '/checkout' ||
    pathname === '/verify-phone' ||
    pathname === '/payment' ||
    pathname === '/order-success' ||
    pathname === '/track-order';

  useEffect(() => {
    return runAfterPageSettles(() => setShouldLoad(true), 12000);
  }, []);

  if (!shouldLoad || shouldHideAssistant) return null;

  return (
    <Suspense fallback={null}>
      <SupportAssistant />
    </Suspense>
  );
};

const usePastHeroBanner = () => {
  const [pastHero, setPastHero] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => {
      const threshold = Math.min(window.innerHeight * 0.82, 720);
      setPastHero(window.scrollY > threshold);
    };

    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);

    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  return pastHero;
};

const FloatingAfterHero: React.FC = () => {
  const pastHero = usePastHeroBanner();
  const { pathname } = useLocation();
  const isAccountEntry = /^\/(login|signup)\/?$/i.test(pathname);

  return (
    <>
      {pastHero && <DeferredSupportAssistant />}
      {!isAccountEntry && <FloatingContactRail key={pathname} pathname={pathname} />}
    </>
  );
};

const App: React.FC = () => {
  const siteShellRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    return runAfterPageSettles(preloadVisitorGeo, 2500);
  }, []);

  // ✅ Initialize Meta Pixel once on app mount
  return (
    <ThemeProvider>
      <AuthProvider>
        <CartProvider>
          <BrowserRouter>
            <AuthModalProvider>
              <ScrollToTop />
              <RouteSeo />
              <RouteAnalytics />
              <CartRecoverySync />
              <OrderSourceTracker />
              <div ref={siteShellRef} className="flex flex-col min-h-screen text-gray-100 bg-dark-bg transition-colors duration-300 relative overflow-x-hidden">
                <RouteSnowfall />
                <Header />
                <CartDrawer />
                <main className="site-main-content flex-grow">
                  <Suspense fallback={null}>
                    <Routes>
                      <Route path="/" element={<Home />} />

                      {/* Dedicated Category Routes */}
                      <Route path="/smart-bands" element={<SmartBands />} />
                      <Route path="/smart-rings" element={<SmartRings />} />
                      <Route path="/bladeless-fan" element={<SmartFans />} />
                      <Route path="/smart-fans" element={<Navigate to="/bladeless-fan" replace />} />
                      <Route path="/smart-monitoring" element={<Navigate to="/shop/all" replace />} />
                      <Route path="/product-category/smart-bracelet" element={<Navigate to="/smart-bands" replace />} />
                      <Route path="/product-category/smart-band" element={<Navigate to="/smart-bands" replace />} />
                      <Route path="/product-category/smart-bands" element={<Navigate to="/smart-bands" replace />} />
                      <Route path="/product-category/smart-ring" element={<Navigate to="/smart-rings" replace />} />
                      <Route path="/product-category/smart-rings" element={<Navigate to="/smart-rings" replace />} />
                      <Route path="/product-category/smart-fan" element={<Navigate to="/bladeless-fan" replace />} />
                      <Route path="/product-category/smart-fans" element={<Navigate to="/bladeless-fan" replace />} />
                      <Route path="/product-category/monitor" element={<Navigate to="/shop/all" replace />} />
                      <Route path="/product-category/smart-monitoring" element={<Navigate to="/shop/all" replace />} />
                      <Route path="/gifting-store" element={<GiftingStore />} />
                      <Route path="/gifting-store/:giftMode" element={<GiftingStore />} />
                      <Route path="/new-arrivals" element={<NewArrivals />} />
                      <Route path="/best-sellers" element={<BestSellers />} />

                      {/* Legacy/General Shop Route for Search/View All */}
                      <Route path="/shop" element={<Shop />} />
                      <Route path="/shop/all" element={<Shop />} />
                      <Route path="/shop/:category/:slug" element={<LegacyProductRedirect />} />
                      <Route path="/shop/:category" element={<Shop />} />

                      <Route path="/product/:id" element={<ProductDetail />} />
                      <Route path="/product/:id/:color" element={<ProductDetail />} />
                      <Route path="/cart" element={<Cart />} />
                      <Route path="/checkout" element={<Checkout />} />
                      <Route path="/verify-phone" element={<VerifyPhone />} />
                      <Route path="/payment" element={<Payment />} />
                      <Route path="/order-success" element={<OrderSuccess />} />
                      <Route path="/track-order" element={<TrackOrder />} />
                      <Route path="/register-warranty" element={<WarrantyRegistration />} />
                      <Route path="/raise-complaint" element={<Complaint />} />
                      <Route path="/login" element={<Login />} />
                      <Route path="/signup" element={<Signup />} />
                      <Route path="/delete-account" element={<DeleteAccount />} />
                      <Route path="/privacy-policy-section" element={<PrivacyPolicySection />} />
                      <Route path="/blog" element={<InfoPage />} />
                      <Route path="/blog/thefuturex-ai-smart-band-ai-assistant" element={<AiSmartBandBlogPage />} />
                      <Route path="/blog/bladeless-tower-fans-by-price" element={<FanPriceGuidePage />} />
                      <Route path="/blog/bladeless-tower-fans-by-price-bengaluru-karnataka-560100" element={<FanPriceGuidePage />} />
                      <Route path="/our-story" element={<OurStory />} />
                      <Route path="/about-us" element={<Navigate to="/info/about-us" replace />} />
                      <Route path="/about" element={<Navigate to="/info/about-us" replace />} />
                      <Route path="/blog/:slug" element={<BlogPostPage />} />
                      <Route path="/blogs/:slug" element={<BlogPostPage />} />
                      <Route path="/info/:slug" element={<InfoPage />} />
                      <Route path="/offers/:slug" element={<OfferPage />} />
                      <Route path="/profile" element={<RequireAuth><Profile /></RequireAuth>} />
                      <Route path="/admin" element={<RequireAdmin><AdminDashboard /></RequireAdmin>} />
                      <Route path="/admin/edit-product" element={<RequireAdmin><AdminEditProductPage /></RequireAdmin>} />
                      <Route path="*" element={<Navigate to="/" replace />} />
                    </Routes>
                  </Suspense>
                </main>
                <FloatingAfterHero />
                <SiteFooter />
              </div>
            </AuthModalProvider>
          </BrowserRouter>
        </CartProvider>
      </AuthProvider>
    </ThemeProvider>
  );
};

export default App;
