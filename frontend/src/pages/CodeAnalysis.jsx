import React from 'react';
import { Navigate } from 'react-router-dom';

export default function CodeAnalysis() {
  // Redirect to Dashboard as requested since upload section is there
  return <Navigate to="/" replace />;
}
