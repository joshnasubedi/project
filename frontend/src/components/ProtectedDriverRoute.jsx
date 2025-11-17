import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedDriverRoute = ({ children }) => {
  const token = localStorage.getItem('driver_token');
  const user = JSON.parse(localStorage.getItem('driver_user') || '{}');
  
  const userRole = user.role?.name || user.role;
  const isDriver = userRole === 'Driver';
  const isAuthenticated = userRole === 'Authenticated';

  console.log('🔐 ProtectedDriverRoute Check:');
  console.log('Driver Token exists:', !!token);
  console.log('User role:', userRole);

  if (!token) {
    console.log('❌ No driver token - redirecting to driver login');
    return <Navigate to="/driver-login" replace />;
  }

  if (!isDriver || isAuthenticated) {
    console.log('❌ Non-driver role detected - redirecting to driver login');
    localStorage.removeItem('driver_token');
    localStorage.removeItem('driver_user');
    
    // Pass error message via state
    return <Navigate 
      to="/driver-login" 
      replace 
      state={{ 
        error: 'Access denied. Driver role required.' 
      }}
    />;
  }

  console.log('✅ Driver access granted');
  return children;
};

export default ProtectedDriverRoute;