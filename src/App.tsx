import { MotionConfig } from 'motion/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { ArtLabProvider } from './context/ArtLabContext';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { CategoriesPage, CategoryDetailPage } from './pages/CategoriesPage';
import { CollectionDetailPage, CollectionsPage } from './pages/CollectionsPage';
import { ExplorePage } from './pages/ExplorePage';
import { HomePage } from './pages/HomePage';
import { MarketplaceDirectoryPage } from './pages/MarketplaceDirectoryPage';
import { ProductDetailPage } from './pages/ProductDetailPage';
import {
  AboutPage,
  AccountPage,
  ContactPage,
  FaqPage,
  FavouritesPage,
  LegalPage,
  NotFoundPage,
} from './pages/StaticStudioPages';

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>
        <ArtLabProvider>
          <BrowserRouter>
            <Layout>
              <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/explore" element={<ExplorePage presetMode="all" />} />
              <Route path="/new-arrivals" element={<ExplorePage presetMode="new" />} />
              <Route path="/featured" element={<ExplorePage presetMode="featured" />} />
              <Route path="/trending" element={<ExplorePage presetMode="trending" />} />
              <Route path="/categories" element={<CategoriesPage />} />
              <Route path="/categories/:slug" element={<CategoryDetailPage />} />
              <Route path="/collections" element={<CollectionsPage />} />
              <Route path="/collections/:slug" element={<CollectionDetailPage />} />
              <Route path="/marketplaces" element={<MarketplaceDirectoryPage />} />
              <Route path="/products/:slug" element={<ProductDetailPage />} />
              <Route path="/product/:slug" element={<ProductDetailPage />} />
              <Route path="/favourites" element={<FavouritesPage />} />
              <Route path="/account" element={<AccountPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/faq" element={<FaqPage />} />
              <Route path="/privacy" element={<LegalPage docType="privacy" />} />
              <Route path="/terms" element={<LegalPage docType="terms" />} />
              <Route path="/copyright" element={<LegalPage docType="copyright" />} />
              <Route path="/affiliate-disclosure" element={<LegalPage docType="affiliate" />} />
              <Route path="/admin" element={<AdminDashboardPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Routes>
          </Layout>
        </BrowserRouter>
      </ArtLabProvider>
    </ErrorBoundary>
  </MotionConfig>
  );
}

export default App;
