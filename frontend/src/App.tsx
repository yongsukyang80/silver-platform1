import { Routes, Route } from 'react-router-dom';
import { Suspense } from 'react';

// Layout components
import MainLayout from './components/layout/MainLayout';
import AuthLayout from './components/layout/AuthLayout';

// Page components
import HomePage from './pages/HomePage';
import SearchPage from './pages/SearchPage';
import InstitutionDetailPage from './pages/InstitutionDetailPage';
import BookingPage from './pages/BookingPage';
import MyBookingsPage from './pages/MyBookingsPage';
import ReviewsPage from './pages/ReviewsPage';
import ProfilePage from './pages/ProfilePage';

// Auth pages
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage';

// Loading component
import LoadingSpinner from './components/ui/LoadingSpinner';

function App() {
  return (
    <Suspense 
      fallback={
        <div className="flex min-h-screen items-center justify-center">
          <LoadingSpinner size="lg" />
        </div>
      }
    >
      <Routes>
        {/* Auth routes */}
        <Route path="/auth" element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="register" element={<RegisterPage />} />
          <Route path="forgot-password" element={<ForgotPasswordPage />} />
        </Route>

        {/* Main application routes */}
        <Route path="/" element={<MainLayout />}>
          <Route index element={<HomePage />} />
          <Route path="search" element={<SearchPage />} />
          <Route path="institutions/:id" element={<InstitutionDetailPage />} />
          <Route path="booking/:institutionId" element={<BookingPage />} />
          <Route path="my-bookings" element={<MyBookingsPage />} />
          <Route path="reviews" element={<ReviewsPage />} />
          <Route path="profile" element={<ProfilePage />} />
        </Route>

        {/* 404 Not Found */}
        <Route 
          path="*" 
          element={
            <div className="flex min-h-screen flex-col items-center justify-center">
              <h1 className="text-6xl font-bold text-gray-900">404</h1>
              <p className="mt-2 text-lg text-gray-600">페이지를 찾을 수 없습니다</p>
              <a 
                href="/" 
                className="mt-4 btn btn-primary btn-lg"
              >
                홈으로 돌아가기
              </a>
            </div>
          } 
        />
      </Routes>
    </Suspense>
  );
}

export default App;
