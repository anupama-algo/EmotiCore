import { Navigate, Outlet } from 'react-router-dom';

export function getCurrentUser() {
  try {
    return JSON.parse(
      sessionStorage.getItem('emoticoreCurrentUser') ||
      localStorage.getItem('emoticoreRememberedUser') ||
      'null'
    );
  } catch {
    return null;
  }
}

export default function ProtectedRoute() {
  return getCurrentUser() ? <Outlet /> : <Navigate to="/auth" replace />;
}
