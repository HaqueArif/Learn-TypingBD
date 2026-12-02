import type { RouteObject } from 'react-router-dom';
import ProtectedRoute from '../components/layout/ProtectedRoute';
import App from '../App';

export const adminRoutes: RouteObject[] = [
  {
    path: '/admin',
    element: (
      <ProtectedRoute role="admin">
        <App />
      </ProtectedRoute>
    ),
  },
];
