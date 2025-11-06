import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { UserPlus } from 'lucide-react';
import { supabase, UserRole } from '../lib/supabase';

export function Register() {
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    confirmPassword: '',
    role: '' as UserRole | '',
    name: '',
    location: '',
    phone_number: '',
    linked_bmc_id: '',
    linked_pu_id: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [bmcOptions, setBmcOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [puOptions, setPuOptions] = useState<Array<{ id: string; name: string }>>([]);
  const { signUp } = useAuth();

  useEffect(() => {
    fetchBMCs();
    fetchPUs();
  }, []);

  const fetchBMCs = async () => {
    const { data } = await supabase
      .from('users')
      .select('id, name')
      .eq('role', 'bmc');
    if (data) setBmcOptions(data);
  };

  const fetchPUs = async () => {
    const { data } = await supabase
      .from('users')
      .select('id, name')
      .eq('role', 'pu');
    if (data) setPuOptions(data);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (formData.password !== formData.confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (!formData.role) {
      setError('Please select a role');
      return;
    }

    setLoading(true);

    const userData: any = {
      role: formData.role,
      name: formData.name,
      location: formData.location,
      phone_number: formData.phone_number,
    };

    if (formData.role === 'cs' && formData.linked_bmc_id) {
      userData.linked_bmc_id = formData.linked_bmc_id;
    }

    if (formData.role === 'bmc' && formData.linked_pu_id) {
      userData.linked_pu_id = formData.linked_pu_id;
    }

    const { error } = await signUp(formData.email, formData.password, userData);

    if (error) {
      setError(error.message);
    }

    setLoading(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-blue-100 py-12 px-4">
      <div className="max-w-2xl w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-4">
              <img
                src="/WhatsApp Image 2025-11-06 at 10.31.31_77560bc7.jpg"
                alt="DairyLink Logo"
                className="h-16 w-auto"
              />
            </div>
            <h1 className="text-3xl font-bold text-gray-800">Create Account</h1>
            <p className="text-gray-600 mt-2">Join the DairyLink network</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="role" className="block text-sm font-medium text-gray-700 mb-2">
                  Role *
                </label>
                <select
                  id="role"
                  name="role"
                  value={formData.role}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                >
                  <option value="">Select Role</option>
                  <option value="cs">Cooperative Society</option>
                  <option value="bmc">Bulk Milk Cooler</option>
                  <option value="pu">Processing Unit</option>
                </select>
              </div>

              <div>
                <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                  Name *
                </label>
                <input
                  id="name"
                  name="name"
                  type="text"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Organization name"
                />
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700 mb-2">
                  Email *
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="you@example.com"
                />
              </div>

              <div>
                <label htmlFor="phone_number" className="block text-sm font-medium text-gray-700 mb-2">
                  Phone Number
                </label>
                <input
                  id="phone_number"
                  name="phone_number"
                  type="tel"
                  value={formData.phone_number}
                  onChange={handleChange}
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Phone number"
                />
              </div>

              <div>
                <label htmlFor="location" className="block text-sm font-medium text-gray-700 mb-2">
                  Location *
                </label>
                <input
                  id="location"
                  name="location"
                  type="text"
                  value={formData.location}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Location"
                />
              </div>

              {formData.role === 'cs' && (
                <div>
                  <label htmlFor="linked_bmc_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Linked BMC
                  </label>
                  <select
                    id="linked_bmc_id"
                    name="linked_bmc_id"
                    value={formData.linked_bmc_id}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="">Select BMC</option>
                    {bmcOptions.map((bmc) => (
                      <option key={bmc.id} value={bmc.id}>
                        {bmc.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {formData.role === 'bmc' && (
                <div>
                  <label htmlFor="linked_pu_id" className="block text-sm font-medium text-gray-700 mb-2">
                    Linked PU
                  </label>
                  <select
                    id="linked_pu_id"
                    name="linked_pu_id"
                    value={formData.linked_pu_id}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  >
                    <option value="">Select PU</option>
                    {puOptions.map((pu) => (
                      <option key={pu.id} value={pu.id}>
                        {pu.name}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-2">
                  Password *
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Min. 6 characters"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700 mb-2">
                  Confirm Password *
                </label>
                <input
                  id="confirmPassword"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                  placeholder="Confirm password"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 focus:ring-4 focus:ring-blue-300 transition disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <UserPlus size={20} />
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <a href="/login" className="text-blue-600 hover:text-blue-700 font-medium">
              Already have an account? Sign in
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}