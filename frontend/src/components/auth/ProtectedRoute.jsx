import React, { useEffect, useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import {
  clearAuthSession,
  getAuthToken,
  getCurrentUser,
  getStoredUser,
  saveAuthSession,
} from '../../services/api';

export function ProtectedRoute({ allowedRoles }) {
  const location = useLocation();
  const token = getAuthToken();
  const [user, setUser] = useState(() => getStoredUser());
  const [authValid, setAuthValid] = useState(Boolean(token));

  useEffect(() => {
    if (!token) {
      setAuthValid(false);
      return;
    }

    let isMounted = true;

    getCurrentUser()
      .then((res) => {
        if (!isMounted) return;
        if (res?.user) {
          saveAuthSession({ user: res.user });
          setUser(res.user);
          setAuthValid(true);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        if (err?.status === 401 || err?.status === 403) {
          clearAuthSession();
          setUser(null);
          setAuthValid(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [token]);

  if (!token || !authValid) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
          successMessage: 'Silakan masuk terlebih dahulu untuk mengakses halaman ini.',
        }}
      />
    );
  }

  // RBAC: cek apakah role akun diizinkan membuka rute ini
  if (Array.isArray(allowedRoles) && allowedRoles.length > 0) {
    const userRole = user?.role;
    if (userRole && !allowedRoles.includes(userRole)) {
      return <Navigate to="/beranda" replace />;
    }
  }

  return <Outlet />;
}

export function GuestRoute() {
  const token = getAuthToken();

  if (token) {
    return <Navigate to="/beranda" replace />;
  }

  return <Outlet />;
}
