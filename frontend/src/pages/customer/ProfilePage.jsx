import React, { useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { updateUser } from '../../redux/slices/authSlice';
import api from '../../services/api';
import { useToast } from '../../context/ToastContext';
import Modal from '../../components/common/Modal';
import { User, Phone, Mail, MapPin, Key, Plus, Trash2, CheckCircle2 } from 'lucide-react';

const ProfilePage = () => {
  const dispatch = useDispatch();
  const { addToast } = useToast();
  const { user } = useSelector((state) => state.auth);

  const [profile, setProfile] = useState({
    name: user?.name || '',
    phone: user?.phone || ''
  });
  const [updatingProfile, setUpdatingProfile] = useState(false);

  // Address Manager
  const [addresses, setAddresses] = useState([]);
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newAddr, setNewAddr] = useState({
    fullName: user?.name || '',
    phone: user?.phone || '',
    street: '',
    villageOrCity: '',
    district: '',
    state: '',
    pincode: '',
    isDefault: false
  });

  // Password Modal
  const [passModalOpen, setPassModalOpen] = useState(false);
  const [passForm, setPassForm] = useState({ currentPassword: '', newPassword: '' });

  const fetchProfile = async () => {
    try {
      const [profRes, addrRes] = await Promise.all([
        api.get('/auth/profile'),
        api.get('/addresses')
      ]);
      if (profRes.data.success) {
        setProfile({
          name: profRes.data.user.name,
          phone: profRes.data.user.phone || ''
        });
      }
      if (addrRes.data.success) {
        setAddresses(addrRes.data.addresses);
      }
    } catch (error) {
      console.error('Error fetching profile data:', error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    setUpdatingProfile(true);
    try {
      const response = await api.put('/auth/profile', profile);
      if (response.data.success) {
        dispatch(updateUser(response.data.user));
        addToast('Profile updated successfully!', 'success');
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to update profile', 'error');
    } finally {
      setUpdatingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    try {
      const response = await api.put('/auth/change-password', passForm);
      if (response.data.success) {
        addToast('Password changed successfully!', 'success');
        setPassModalOpen(false);
        setPassForm({ currentPassword: '', newPassword: '' });
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to change password', 'error');
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/addresses', newAddr);
      if (response.data.success) {
        addToast('Address added!', 'success');
        setAddModalOpen(false);
        fetchProfile();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to add address', 'error');
    }
  };

  const handleDeleteAddress = async (addrId) => {
    try {
      const response = await api.delete(`/addresses/${addrId}`);
      if (response.data.success) {
        addToast('Address removed', 'info');
        fetchProfile();
      }
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete address', 'error');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="border-b border-slate-200 pb-4">
        <h1 className="text-3xl font-extrabold text-slate-900">User Profile</h1>
        <p className="text-xs text-slate-500 mt-1">Manage personal info, security, and saved delivery addresses</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Account Info Form */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <User className="w-5 h-5 text-emerald-600" />
            <span>Personal Information</span>
          </h2>

          <form onSubmit={handleUpdateProfile} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Email Address</label>
              <input
                type="email"
                disabled
                value={user?.email || ''}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3 text-slate-500 cursor-not-allowed"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Phone Number</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                placeholder="10-digit mobile number"
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3"
              />
            </div>

            <div className="pt-2 flex items-center justify-between">
              <button
                type="submit"
                disabled={updatingProfile}
                className="px-6 py-2.5 bg-emerald-600 text-white font-bold rounded-xl hover:bg-emerald-700 transition-colors"
              >
                {updatingProfile ? 'Saving...' : 'Save Profile'}
              </button>

              <button
                type="button"
                onClick={() => setPassModalOpen(true)}
                className="text-emerald-600 font-bold hover:underline flex items-center gap-1"
              >
                <Key className="w-4 h-4" /> Change Password
              </button>
            </div>
          </form>
        </div>

        {/* Address Management */}
        <div className="lg:col-span-6 bg-white p-6 sm:p-8 rounded-3xl border border-slate-100 shadow-sm space-y-6">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-600" />
              <span>Saved Delivery Addresses ({addresses.length})</span>
            </h2>
            <button
              onClick={() => setAddModalOpen(true)}
              className="text-xs font-bold text-emerald-600 hover:bg-emerald-50 px-3 py-1.5 rounded-xl transition-colors flex items-center gap-1"
            >
              <Plus className="w-4 h-4" /> Add Address
            </button>
          </div>

          <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
            {addresses.map((addr) => (
              <div key={addr._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-100 text-xs flex justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-slate-900">{addr.fullName}</span>
                    {addr.isDefault && (
                      <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-md">
                        DEFAULT
                      </span>
                    )}
                  </div>
                  <p className="text-slate-600">
                    {addr.street}, {addr.villageOrCity}, {addr.district}, {addr.state} - {addr.pincode}
                  </p>
                  <p className="text-slate-500">Phone: {addr.phone}</p>
                </div>
                <button
                  onClick={() => handleDeleteAddress(addr._id)}
                  className="text-rose-500 hover:bg-rose-50 p-2 rounded-xl transition-colors self-start"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Change Password Modal */}
      <Modal isOpen={passModalOpen} onClose={() => setPassModalOpen(false)} title="Change Account Password">
        <form onSubmit={handleChangePassword} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-slate-700 block mb-1">Current Password</label>
            <input
              type="password"
              required
              value={passForm.currentPassword}
              onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3"
            />
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">New Password</label>
            <input
              type="password"
              required
              minLength={6}
              value={passForm.newPassword}
              onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3"
            />
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPassModalOpen(false)}
              className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl">
              Update Password
            </button>
          </div>
        </form>
      </Modal>

      {/* Add Address Modal */}
      <Modal isOpen={addModalOpen} onClose={() => setAddModalOpen(false)} title="Add Delivery Address">
        <form onSubmit={handleAddAddress} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Full Name</label>
              <input
                type="text"
                required
                value={newAddr.fullName}
                onChange={(e) => setNewAddr({ ...newAddr, fullName: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">Phone</label>
              <input
                type="text"
                required
                value={newAddr.phone}
                onChange={(e) => setNewAddr({ ...newAddr, phone: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>
          <div>
            <label className="font-bold text-slate-700 block mb-1">Street Address</label>
            <input
              type="text"
              required
              value={newAddr.street}
              onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Village / City</label>
              <input
                type="text"
                required
                value={newAddr.villageOrCity}
                onChange={(e) => setNewAddr({ ...newAddr, villageOrCity: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">District</label>
              <input
                type="text"
                required
                value={newAddr.district}
                onChange={(e) => setNewAddr({ ...newAddr, district: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-slate-700 block mb-1">State</label>
              <input
                type="text"
                required
                value={newAddr.state}
                onChange={(e) => setNewAddr({ ...newAddr, state: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
            <div>
              <label className="font-bold text-slate-700 block mb-1">PIN Code</label>
              <input
                type="text"
                required
                value={newAddr.pincode}
                onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5"
              />
            </div>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="px-4 py-2 rounded-xl font-semibold text-slate-600 hover:bg-slate-100"
            >
              Cancel
            </button>
            <button type="submit" className="px-5 py-2 bg-emerald-600 text-white font-bold rounded-xl">
              Save Address
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

export default ProfilePage;
