import { MotionConfig } from 'motion/react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider } from './context/AppContext';
import { MainLayout } from './layouts/MainLayout';
import { AssistantPage } from './pages/Assistant/AssistantPage';
import { AuthPage } from './pages/Auth/AuthPage';
import { ComparePage } from './pages/Compare/ComparePage';
import { DashboardPage } from './pages/Dashboard/DashboardPage';
import { ExplorePage } from './pages/Explore/ExplorePage';
import { HomePage } from './pages/Home/HomePage';
import { ProductDetailsPage } from './pages/ProductDetails/ProductDetailsPage';

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <AppProvider>
        <BrowserRouter>
          <MainLayout>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/assistant" element={<AssistantPage />} />
              <Route path="/explore" element={<ExplorePage />} />
              <Route path="/product/:id" element={<ProductDetailsPage />} />
              <Route path="/compare" element={<ComparePage />} />
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/auth" element={<AuthPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </MainLayout>
        </BrowserRouter>
      </AppProvider>
    </MotionConfig>
  );
}
