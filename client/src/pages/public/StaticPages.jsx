import React from 'react';
import { BarChart3, Shield, Zap } from 'lucide-react';

export const About = () => (
  <div className="py-16 px-6">
    <div className="max-w-3xl mx-auto">
      <div className="text-center mb-12">
        <div className="w-14 h-14 bg-blue-600 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <BarChart3 size={28} className="text-white" />
        </div>
        <h1 className="text-4xl font-extrabold text-gray-900 mb-3">About SaaS Platform</h1>
        <p className="text-gray-500 text-lg">A production-ready full-stack SaaS billing & analytics platform.</p>
      </div>

      <div className="card mb-6">
        <h2 className="text-xl font-bold text-gray-900 mb-3">What is this?</h2>
        <p className="text-gray-600 text-sm leading-relaxed">
          SaaS Platform is a complete full-stack web application built with the MERN stack (MongoDB, Express, React, Node.js). It demonstrates production-quality architecture including role-based access control, Stripe billing integration, real-time analytics, and a clean, responsive UI.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { icon: Shield, title: 'Secure by default', desc: 'JWT auth, bcrypt hashing, RBAC middleware' },
          { icon: Zap, title: 'Production ready', desc: 'Deploy to Vercel + Render in minutes' },
          { icon: BarChart3, title: 'Analytics built in', desc: 'Revenue, user growth, churn metrics' },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="card text-center">
            <div className="w-10 h-10 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mx-auto mb-3">
              <Icon size={18} />
            </div>
            <p className="font-semibold text-gray-900 text-sm">{title}</p>
            <p className="text-xs text-gray-500 mt-1">{desc}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold text-gray-900 mb-3">Tech Stack</h2>
        <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
          {['React.js + Vite', 'Tailwind CSS', 'React Router DOM', 'Recharts', 'Node.js + Express', 'MongoDB + Mongoose', 'JWT + bcryptjs', 'Stripe API'].map(t => (
            <div key={t} className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
              {t}
            </div>
          ))}
        </div>
      </div>
    </div>
  </div>
);

export const Contact = () => {
  const [sent, setSent] = React.useState(false);
  return (
    <div className="py-16 px-6">
      <div className="max-w-lg mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-gray-900 mb-3">Get in touch</h1>
          <p className="text-gray-500">Have questions? We'd love to hear from you.</p>
        </div>

        {sent ? (
          <div className="card text-center py-12">
            <div className="w-12 h-12 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">✓</div>
            <h3 className="text-lg font-semibold text-gray-900 mb-1">Message sent!</h3>
            <p className="text-gray-500 text-sm">We'll get back to you within 24 hours.</p>
          </div>
        ) : (
          <div className="card">
            <form className="space-y-4" onSubmit={e => { e.preventDefault(); setSent(true); }}>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <input className="input" placeholder="John Doe" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input type="email" className="input" placeholder="john@example.com" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Subject</label>
                <input className="input" placeholder="How can we help?" required />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Message</label>
                <textarea className="input h-28 resize-none" placeholder="Your message..." required />
              </div>
              <button type="submit" className="btn-primary w-full py-2.5">Send Message</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
};
