import React from 'react';
import { Navigate } from 'react-router-dom';

/**
 * This component acts as an entry point or redirector 
 * to automatically navigate users to the customer home page (/).
 */
const Index = () => {
  return <Navigate to="/" replace />;
};

export default Index;
