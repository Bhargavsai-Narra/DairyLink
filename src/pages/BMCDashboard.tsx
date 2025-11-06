import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, BMCEntry, CSEntry } from '../lib/supabase';
import { LogOut, Plus, Filter, TrendingUp } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function BMCDashboard() {
  const { user, signOut } = useAuth();
  const [bmcEntries, setBmcEntries] = useState<BMCEntry[]>([]);
  const [csEntries, setCsEntries] = useState<CSEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterSlot, setFilterSlot] = useState<'Morning' | 'Evening' | ''>('');
  const [filterCS, setFilterCS] = useState('');
  const [csOptions, setCsOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [formData, setFormData] = useState({
    in_time: '',
    out_time: '',
    density: '',
    vehicle_number: '',
    driver_name: '',
    driver_mobile_number: '',
    driver_experience: '',
    net_quantity_litres: '',
    number_of_cans: '',
  });

  useEffect(() => {
    fetchCSOptions();
    fetchEntries();
  }, [filterDate, filterSlot, filterCS]);

  const fetchCSOptions = async () => {
    const { data } = await supabase
      .from('users')
      .select('id, name')
      .eq('linked_bmc_id', user?.id);
    if (data) setCsOptions(data);
  };

  const fetchEntries = async () => {
    let bmcQuery = supabase
      .from('bmc_entries')
      .select('*')
      .eq('bmc_id', user?.id)
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false });

    if (filterDate) {
      bmcQuery = bmcQuery.eq('entry_date', filterDate);
    } else {
      const today = new Date().toISOString().split('T')[0];
      bmcQuery = bmcQuery.eq('entry_date', today);
    }

    const { data: bmcData } = await bmcQuery;

    let csQuery = supabase
      .from('cs_entries')
      .select('*')
      .eq('linked_bmc_id', user?.id)
      .order('entry_date', { ascending: false });

    if (filterDate) {
      csQuery = csQuery.eq('entry_date', filterDate);
    }

    if (filterSlot) {
      csQuery = csQuery.eq('slot', filterSlot);
    }

    if (filterCS) {
      csQuery = csQuery.eq('cs_id', filterCS);
    }

    const { data: csData } = await csQuery;

    if (bmcData) setBmcEntries(bmcData as BMCEntry[]);
    if (csData) setCsEntries(csData as CSEntry[]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('bmc_entries').insert({
      bmc_id: user?.id,
      linked_pu_id: user?.linked_pu_id,
      in_time: new Date(formData.in_time).toISOString(),
      out_time: formData.out_time ? new Date(formData.out_time).toISOString() : null,
      density: parseFloat(formData.density),
      vehicle_number: formData.vehicle_number,
      driver_name: formData.driver_name,
      driver_mobile_number: formData.driver_mobile_number,
      driver_experience: formData.driver_experience,
      net_quantity_litres: parseFloat(formData.net_quantity_litres),
      number_of_cans: parseInt(formData.number_of_cans),
      entry_date: new Date().toISOString().split('T')[0],
    });

    if (!error) {
      setShowForm(false);
      setFormData({
        in_time: '',
        out_time: '',
        density: '',
        vehicle_number: '',
        driver_name: '',
        driver_mobile_number: '',
        driver_experience: '',
        net_quantity_litres: '',
        number_of_cans: '',
      });
      fetchEntries();
    }

    setLoading(false);
  };

  const chartData = bmcEntries.map((entry) => ({
    date: new Date(entry.entry_date).toLocaleDateString(),
    density: parseFloat(entry.density.toString()),
    quantity: parseFloat(entry.net_quantity_litres.toString()),
  }));

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3">
              <img
                src="/WhatsApp Image 2025-11-06 at 10.31.31_77560bc7.jpg"
                alt="DairyLink Logo"
                className="h-10 w-auto"
              />
              <div>
                <h1 className="text-xl font-bold text-gray-800">Bulk Milk Cooler</h1>
                <p className="text-sm text-gray-600">{user?.name}</p>
              </div>
            </div>
            <button
              onClick={() => signOut()}
              className="flex items-center gap-2 px-4 py-2 text-red-600 hover:bg-red-50 rounded-lg transition"
            >
              <LogOut size={18} />
              Sign Out
            </button>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          <div className="bg-white rounded-xl shadow-sm p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">BMC Processing Entries</h3>
            <button
              onClick={() => setShowForm(!showForm)}
              className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
            >
              <Plus size={20} />
              New BMC Entry
            </button>
          </div>

          <div className="bg-white rounded-xl shadow-sm p-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter size={20} className="text-gray-600" />
              <h3 className="text-lg font-semibold text-gray-800">Filters</h3>
            </div>
            <div className="space-y-3">
              <input
                type="date"
                value={filterDate}
                onChange={(e) => setFilterDate(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <select
                value={filterSlot}
                onChange={(e) => setFilterSlot(e.target.value as 'Morning' | 'Evening' | '')}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Slots</option>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
              </select>
              <select
                value={filterCS}
                onChange={(e) => setFilterCS(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All CS</option>
                {csOptions.map((cs) => (
                  <option key={cs.id} value={cs.id}>
                    {cs.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">New BMC Processing Entry</h3>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">In Time *</label>
                  <input
                    type="datetime-local"
                    value={formData.in_time}
                    onChange={(e) => setFormData({ ...formData, in_time: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Out Time</label>
                  <input
                    type="datetime-local"
                    value={formData.out_time}
                    onChange={(e) => setFormData({ ...formData, out_time: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Density *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.density}
                    onChange={(e) => setFormData({ ...formData, density: e.target.value })}
                    required
                    min="0"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Net Quantity (Litres) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.net_quantity_litres}
                    onChange={(e) => setFormData({ ...formData, net_quantity_litres: e.target.value })}
                    required
                    min="0"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Number of Cans *</label>
                  <input
                    type="number"
                    value={formData.number_of_cans}
                    onChange={(e) => setFormData({ ...formData, number_of_cans: e.target.value })}
                    required
                    min="0"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Vehicle Number *</label>
                  <input
                    type="text"
                    value={formData.vehicle_number}
                    onChange={(e) => setFormData({ ...formData, vehicle_number: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Driver Name *</label>
                  <input
                    type="text"
                    value={formData.driver_name}
                    onChange={(e) => setFormData({ ...formData, driver_name: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Driver Mobile *</label>
                  <input
                    type="tel"
                    value={formData.driver_mobile_number}
                    onChange={(e) => setFormData({ ...formData, driver_mobile_number: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Driver Experience</label>
                  <input
                    type="text"
                    value={formData.driver_experience}
                    onChange={(e) => setFormData({ ...formData, driver_experience: e.target.value })}
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition disabled:opacity-50"
                >
                  {loading ? 'Saving...' : 'Save Entry'}
                </button>
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        )}

        {chartData.length > 0 && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <div className="flex items-center gap-2 mb-4">
              <TrendingUp size={20} className="text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-800">Milk Collected vs Density</h3>
            </div>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis yAxisId="left" label={{ value: 'Quantity (L)', angle: -90, position: 'insideLeft' }} />
                <YAxis yAxisId="right" orientation="right" label={{ value: 'Density', angle: 90, position: 'insideRight' }} />
                <Tooltip />
                <Legend />
                <Line yAxisId="left" type="monotone" dataKey="quantity" stroke="#2563eb" name="Quantity (L)" />
                <Line yAxisId="right" type="monotone" dataKey="density" stroke="#16a34a" name="Density" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">Linked CS Entries</h3>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slot</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cans</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity (L)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Driver</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {csEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      No CS entries found.
                    </td>
                  </tr>
                ) : (
                  csEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(entry.entry_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            entry.slot === 'Morning' ? 'bg-yellow-100 text-yellow-800' : 'bg-blue-100 text-blue-800'
                          }`}
                        >
                          {entry.slot}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.number_of_cans}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.net_quantity_litres}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.vehicle_number}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        <div>{entry.driver_name}</div>
                        <div className="text-xs text-gray-500">{entry.driver_mobile_number}</div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">BMC Processing Entries</h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">In Time</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Density</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity (L)</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cans</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {bmcEntries.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                      No BMC entries found. Create your first entry to get started.
                    </td>
                  </tr>
                ) : (
                  bmcEntries.map((entry) => (
                    <tr key={entry.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(entry.entry_date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                        {new Date(entry.in_time).toLocaleString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.density}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.net_quantity_litres}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.number_of_cans}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.vehicle_number}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}