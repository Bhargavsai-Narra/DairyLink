import { useEffect, useState } from 'react';
import { useAuth } from './contexts/AuthContext';
import { Landing } from './pages/Landing';
import { Login } from './pages/Login';
import { Register } from './pages/Register';
import { CSDashboard } from './pages/CSDashboard';
import { BMCDashboard } from './pages/BMCDashboard';
import { PUDashboard } from './pages/PUDashboard';

function App() {
  const { user, loading } = useAuth();
  const [currentPage, setCurrentPage] = useState<'landing' | 'login' | 'register'>('landing');

  useEffect(() => {
    const path = window.location.pathname;
    if (path === '/register') {
      setCurrentPage('register');
    } else if (path === '/login') {
      setCurrentPage('login');
    } else {
      setCurrentPage('landing');
    }

    const handlePopState = () => {
      const path = window.location.pathname;
      if (path === '/register') {
        setCurrentPage('register');
      } else if (path === '/login') {
        setCurrentPage('login');
      } else {
        setCurrentPage('landing');
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  useEffect(() => {
    const links = document.querySelectorAll('a[href^="/"]');
    const handleClick = (e: Event) => {
      e.preventDefault();
      const target = e.currentTarget as HTMLAnchorElement;
      const path = target.getAttribute('href');
      if (path) {
        window.history.pushState({}, '', path);
        if (path === '/register') {
          setCurrentPage('register');
        } else if (path === '/login') {
          setCurrentPage('login');
        } else {
          setCurrentPage('landing');
        }
      }
    };

    links.forEach((link) => link.addEventListener('click', handleClick));
    return () => {
      links.forEach((link) => link.removeEventListener('click', handleClick));
    };
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    if (currentPage === 'register') {
      return <Register />;
    }
    if (currentPage === 'login') {
      return <Login />;
    }
    return <Landing />;
  }

  if (user.role === 'cs') {
    return <CSDashboard />;
  }

  if (user.role === 'bmc') {
    return <BMCDashboard />;
  }

  if (user.role === 'pu') {
    return <PUDashboard />;
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="text-center">
        <p className="text-red-600 text-xl font-semibold">Invalid User Role</p>
        <p className="text-gray-600 mt-2">Please contact support for assistance.</p>
      </div>
    </div>
  );
}

export default App;