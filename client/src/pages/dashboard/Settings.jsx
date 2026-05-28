import React, { useState } from 'react';
import { Bell, Shield, Trash2, AlertTriangle } from 'lucide-react';
import Modal from '../../components/ui/Modal';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

const Toggle = ({ label, description, defaultChecked = false }) => {
  const [checked, setChecked] = useState(defaultChecked);
  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div>
        <p className="text-sm font-medium text-gray-900">{label}</p>
        {description && <p className="text-xs text-gray-500 mt-0.5">{description}</p>}
      </div>
      <button
        onClick={() => setChecked(!checked)}
        className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${checked ? 'bg-blue-600' : 'bg-gray-300'}`}
      >
        <span className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white transition-transform ${checked ? 'translate-x-4' : 'translate-x-0.5'}`} />
      </button>
    </div>
  );
};

const Settings = () => {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [deleteModal, setDeleteModal] = useState(false);

  const handleDeleteAccount = async () => {
    toast.error('Account deletion is disabled in demo mode.');
    setDeleteModal(false);
  };

  return (
    <div className="max-w-2xl space-y-6">
      {/* Notifications */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-50 rounded-lg text-blue-600"><Bell size={18} /></div>
          <h3 className="font-semibold text-gray-900">Notification Preferences</h3>
        </div>
        <Toggle label="Email billing receipts" description="Get an email for each payment" defaultChecked={true} />
        <Toggle label="Subscription renewal reminders" description="3 days before renewal" defaultChecked={true} />
        <Toggle label="Failed payment alerts" description="Notify when a payment fails" defaultChecked={true} />
        <Toggle label="Product updates & news" description="Monthly newsletter" defaultChecked={false} />
      </div>

      {/* Security */}
      <div className="card">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-green-50 rounded-lg text-green-600"><Shield size={18} /></div>
          <h3 className="font-semibold text-gray-900">Security Settings</h3>
        </div>
        <Toggle label="Two-factor authentication" description="Extra security for your account" defaultChecked={false} />
        <Toggle label="Login notifications" description="Email when new device logs in" defaultChecked={true} />
        <Toggle label="Session timeout" description="Auto logout after 30 min inactivity" defaultChecked={false} />
      </div>

      {/* Danger zone */}
      <div className="card border-red-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-red-50 rounded-lg text-red-600"><AlertTriangle size={18} /></div>
          <h3 className="font-semibold text-red-700">Danger Zone</h3>
        </div>
        <p className="text-sm text-gray-600 mb-4">
          Permanently delete your account and all associated data. This action cannot be undone.
        </p>
        <button
          onClick={() => setDeleteModal(true)}
          className="btn-danger flex items-center gap-2 text-sm"
        >
          <Trash2 size={15} />
          Delete Account
        </button>
      </div>

      <Modal isOpen={deleteModal} onClose={() => setDeleteModal(false)} title="Delete Account" size="sm">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-3 bg-red-50 rounded-lg">
            <AlertTriangle size={18} className="text-red-600 shrink-0" />
            <p className="text-sm text-red-700">This will permanently delete your account, subscriptions, and all data.</p>
          </div>
          <div className="flex gap-3 justify-end">
            <button onClick={() => setDeleteModal(false)} className="btn-secondary text-sm">Cancel</button>
            <button onClick={handleDeleteAccount} className="btn-danger text-sm">Delete My Account</button>
          </div>
        </div>
      </Modal>
    </div>
  );
};

export default Settings;
