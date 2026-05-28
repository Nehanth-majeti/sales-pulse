import React from 'react';
import { Outlet, Link } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';

const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-gray-900">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
              <BarChart3 size={16} className="text-white" />
            </div>
            SaaS Platform
          </Link>
          <div className="flex items-center gap-4 text-sm">
            <Link to="/pricing" className="text-gray-600 hover:text-gray-900 transition-colors">Pricing</Link>
            <Link to="/about" className="text-gray-600 hover:text-gray-900 transition-colors">About</Link>
            <Link to="/login" className="text-gray-600 hover:text-gray-900 transition-colors">Login</Link>
            <Link to="/register" className="btn-primary text-sm py-1.5 px-4">Get started</Link>
          </div>
        </div>
      </nav>
      <Outlet />
    </div>
  );
};

export default PublicLayout;
