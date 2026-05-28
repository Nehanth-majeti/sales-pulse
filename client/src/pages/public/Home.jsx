import React from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Shield, Zap, Users, CreditCard, TrendingUp, Check } from 'lucide-react';

const features = [
  { icon: CreditCard, title: 'Stripe Billing', desc: 'Subscriptions, invoices, and webhooks out of the box.' },
  { icon: BarChart3, title: 'Analytics Dashboard', desc: 'Revenue trends, user growth, and subscription metrics.' },
  { icon: Shield, title: 'Role-Based Access', desc: 'Admin, Manager, and User roles with fine-grained control.' },
  { icon: Zap, title: 'JWT Authentication', desc: 'Secure, stateless auth with bcrypt password hashing.' },
  { icon: Users, title: 'User Management', desc: 'Manage users, roles, and account status from one panel.' },
  { icon: TrendingUp, title: 'Real-time Insights', desc: 'Churn rate, MRR, ARR, and payment success rates.' },
];

const Home = () => (
  <div>
    {/* Hero */}
    <section className="bg-gradient-to-br from-blue-600 to-indigo-700 text-white py-24 px-6">
      <div className="max-w-4xl mx-auto text-center">
        <span className="inline-block bg-white bg-opacity-20 text-white text-xs font-semibold px-3 py-1 rounded-full mb-6 tracking-wide uppercase">
          Production-Ready SaaS Platform
        </span>
        <h1 className="text-4xl sm:text-5xl font-extrabold leading-tight mb-6">
          The complete billing &<br />analytics foundation
        </h1>
        <p className="text-blue-100 text-lg mb-10 max-w-2xl mx-auto">
          Built with MERN stack + Stripe. Launch your SaaS with subscriptions, analytics, and role-based access control — all ready to deploy.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link to="/register" className="bg-white text-blue-700 font-bold px-8 py-3 rounded-xl hover:bg-blue-50 transition-colors text-sm">
            Get Started Free
          </Link>
          <Link to="/pricing" className="border-2 border-white text-white font-bold px-8 py-3 rounded-xl hover:bg-white hover:text-blue-700 transition-colors text-sm">
            View Pricing
          </Link>
        </div>
      </div>
    </section>

    {/* Features */}
    <section className="py-20 px-6 bg-white">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-extrabold text-gray-900 mb-3">Everything you need</h2>
          <p className="text-gray-500 max-w-xl mx-auto">A full-stack platform covering auth, billing, analytics, and admin — all connected and ready to go.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card hover:shadow-md transition-shadow">
              <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-3">
                <Icon size={20} />
              </div>
              <h3 className="font-bold text-gray-900 mb-1">{title}</h3>
              <p className="text-sm text-gray-500">{desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>

    {/* Social proof */}
    <section className="py-16 px-6 bg-gray-50">
      <div className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
        {[['3 Roles', 'Admin, Manager, User RBAC'], ['Stripe Ready', 'Checkout + webhooks wired'], ['Full REST API', '20+ endpoints documented']].map(([v, l]) => (
          <div key={v} className="card">
            <p className="text-2xl font-extrabold text-blue-600">{v}</p>
            <p className="text-sm text-gray-500 mt-1">{l}</p>
          </div>
        ))}
      </div>
    </section>

    {/* CTA */}
    <section className="py-20 px-6 bg-gray-900 text-white text-center">
      <h2 className="text-3xl font-extrabold mb-4">Ready to launch?</h2>
      <p className="text-gray-400 mb-8 text-sm">Get up and running in minutes with seed data included.</p>
      <Link to="/register" className="bg-blue-600 text-white font-bold px-10 py-3 rounded-xl hover:bg-blue-500 transition-colors text-sm">
        Create Free Account
      </Link>
    </section>
  </div>
);

export default Home;
