import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { supabase, PUEntry, BMCEntry, CSEntry } from '../lib/supabase';
import { LogOut, Plus, Filter, TrendingUp } from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, Tooltip, LineChart, Line, XAxis, YAxis, CartesianGrid } from 'recharts';

export function PUDashboard() {
  const { user, signOut } = useAuth();
  const [puEntries, setPuEntries] = useState<PUEntry[]>([]);
  const [bmcEntries, setBmcEntries] = useState<BMCEntry[]>([]);
  const [csEntries, setCsEntries] = useState<CSEntry[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [filterDate, setFilterDate] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterBMC, setFilterBMC] = useState('');
  const [filterCS, setFilterCS] = useState('');
  const [filterSlot, setFilterSlot] = useState<'Morning' | 'Evening' | ''>('');
  const [filterFatCategory, setFilterFatCategory] = useState<'Low' | 'High' | 'Standard' | ''>('');
  const [sortBy, setSortBy] = useState<'quantity' | 'density' | 'fat'>('quantity');
  const [bmcOptions, setBmcOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [csOptions, setCsOptions] = useState<Array<{ id: string; name: string }>>([]);
  const [formData, setFormData] = useState({
    in_time: '',
    received_time: '',
    checked_time: '',
    fat_category: 'Standard' as 'Low' | 'High' | 'Standard',
    fat_percentage: '',
    snf_percentage: '',
    low_fat_quantity: '',
    high_fat_quantity: '',
    standard_quantity: '',
    remarks: '',
  });

  useEffect(() => {
    fetchOptions();
    fetchEntries();
  }, [filterDate, filterMonth, filterBMC, filterCS, filterSlot, filterFatCategory, sortBy]);

  const fetchOptions = async () => {
    const { data: bmcData } = await supabase
      .from('users')
      .select('id, name')
      .eq('linked_pu_id', user?.id);
    if (bmcData) setBmcOptions(bmcData);

    const { data: csData } = await supabase
      .from('users')
      .select('id, name')
      .eq('role', 'cs');
    if (csData) setCsOptions(csData);
  };

  const fetchEntries = async () => {
    let puQuery = supabase
      .from('pu_entries')
      .select('*')
      .eq('pu_id', user?.id)
      .order('entry_date', { ascending: false });

    if (filterDate) {
      puQuery = puQuery.eq('entry_date', filterDate);
    } else if (filterMonth) {
      const [year, month] = filterMonth.split('-');
      puQuery = puQuery.gte('entry_date', `${year}-${month}-01`);
      puQuery = puQuery.lte('entry_date', `${year}-${month}-31`);
    }

    if (filterFatCategory) {
      puQuery = puQuery.eq('fat_category', filterFatCategory);
    }

    const { data: puData } = await puQuery;

    let bmcQuery = supabase
      .from('bmc_entries')
      .select('*')
      .eq('linked_pu_id', user?.id)
      .order('entry_date', { ascending: false });

    if (filterBMC) {
      bmcQuery = bmcQuery.eq('bmc_id', filterBMC);
    }

    if (filterDate) {
      bmcQuery = bmcQuery.eq('entry_date', filterDate);
    }

    const { data: bmcData } = await bmcQuery;

    let csQuery = supabase
      .from('cs_entries')
      .select('*')
      .order('entry_date', { ascending: false })
      .limit(100);

    if (filterCS) {
      csQuery = csQuery.eq('cs_id', filterCS);
    }

    if (filterSlot) {
      csQuery = csQuery.eq('slot', filterSlot);
    }

    const { data: csData } = await csQuery;

    if (puData) {
      let sortedData = [...puData];
      if (sortBy === 'fat') {
        sortedData.sort((a, b) => parseFloat(b.fat_percentage.toString()) - parseFloat(a.fat_percentage.toString()));
      }
      setPuEntries(sortedData as PUEntry[]);
    }

    if (bmcData) {
      let sortedData = [...bmcData];
      if (sortBy === 'density') {
        sortedData.sort((a, b) => parseFloat(b.density.toString()) - parseFloat(a.density.toString()));
      } else if (sortBy === 'quantity') {
        sortedData.sort((a, b) => parseFloat(b.net_quantity_litres.toString()) - parseFloat(a.net_quantity_litres.toString()));
      }
      setBmcEntries(sortedData as BMCEntry[]);
    }

    if (csData) {
      let sortedData = [...csData];
      if (sortBy === 'quantity') {
        sortedData.sort((a, b) => parseFloat(b.net_quantity_litres.toString()) - parseFloat(a.net_quantity_litres.toString()));
      }
      setCsEntries(sortedData as CSEntry[]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { error } = await supabase.from('pu_entries').insert({
      pu_id: user?.id,
      in_time: new Date(formData.in_time).toISOString(),
      received_time: new Date(formData.received_time).toISOString(),
      checked_time: new Date(formData.checked_time).toISOString(),
      fat_category: formData.fat_category,
      fat_percentage: parseFloat(formData.fat_percentage),
      snf_percentage: parseFloat(formData.snf_percentage),
      low_fat_quantity: formData.low_fat_quantity ? parseFloat(formData.low_fat_quantity) : 0,
      high_fat_quantity: formData.high_fat_quantity ? parseFloat(formData.high_fat_quantity) : 0,
      standard_quantity: formData.standard_quantity ? parseFloat(formData.standard_quantity) : 0,
      remarks: formData.remarks,
      entry_date: new Date().toISOString().split('T')[0],
    });

    if (!error) {
      setShowForm(false);
      setFormData({
        in_time: '',
        received_time: '',
        checked_time: '',
        fat_category: 'Standard',
        fat_percentage: '',
        snf_percentage: '',
        low_fat_quantity: '',
        high_fat_quantity: '',
        standard_quantity: '',
        remarks: '',
      });
      fetchEntries();
    }

    setLoading(false);
  };

  const fatDistributionData = puEntries.reduce((acc: any[], entry) => {
    const category = entry.fat_category;
    const existing = acc.find((item) => item.name === category);
    const quantity =
      (parseFloat(entry.low_fat_quantity?.toString() || '0')) +
      (parseFloat(entry.high_fat_quantity?.toString() || '0')) +
      (parseFloat(entry.standard_quantity?.toString() || '0'));

    if (existing) {
      existing.value += quantity;
    } else {
      acc.push({ name: category, value: quantity });
    }

    return acc;
  }, []);

  const qualityTrendData = puEntries.slice(0, 10).reverse().map((entry) => ({
    date: new Date(entry.entry_date).toLocaleDateString(),
    fat: parseFloat(entry.fat_percentage.toString()),
    snf: parseFloat(entry.snf_percentage.toString()),
  }));

  const COLORS = {
    Low: '#ef4444',
    High: '#22c55e',
    Standard: '#3b82f6',
  };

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
                <h1 className="text-xl font-bold text-gray-800">Processing Unit</h1>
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
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <h2 className="text-2xl font-bold text-gray-800">Quality Analysis Dashboard</h2>
          <button
            onClick={() => setShowForm(!showForm)}
            className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition font-semibold"
          >
            <Plus size={20} />
            New Quality Entry
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
          <div className="flex items-center gap-2 mb-4">
            <Filter size={20} className="text-gray-600" />
            <h3 className="text-lg font-semibold text-gray-800">Filters & Sorting</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Date</label>
              <input
                type="date"
                value={filterDate}
                onChange={(e) => {
                  setFilterDate(e.target.value);
                  setFilterMonth('');
                }}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Month</label>
              <input
                type="month"
                value={filterMonth}
                onChange={(e) => {
                  setFilterMonth(e.target.value);
                  setFilterDate('');
                }}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">BMC</label>
              <select
                value={filterBMC}
                onChange={(e) => setFilterBMC(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All BMCs</option>
                {bmcOptions.map((bmc) => (
                  <option key={bmc.id} value={bmc.id}>
                    {bmc.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">CS</label>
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
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Slot</label>
              <select
                value={filterSlot}
                onChange={(e) => setFilterSlot(e.target.value as 'Morning' | 'Evening' | '')}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Slots</option>
                <option value="Morning">Morning</option>
                <option value="Evening">Evening</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Fat Category</label>
              <select
                value={filterFatCategory}
                onChange={(e) => setFilterFatCategory(e.target.value as 'Low' | 'High' | 'Standard' | '')}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">All Categories</option>
                <option value="Low">Low Fat</option>
                <option value="High">High Fat</option>
                <option value="Standard">Standard</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Sort By</label>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as 'quantity' | 'density' | 'fat')}
                className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="quantity">Quantity</option>
                <option value="density">Density</option>
                <option value="fat">Fat Percentage</option>
              </select>
            </div>
          </div>
        </div>

        {showForm && (
          <div className="bg-white rounded-xl shadow-sm p-6 mb-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">New Quality Analysis Entry</h3>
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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Received Time *</label>
                  <input
                    type="datetime-local"
                    value={formData.received_time}
                    onChange={(e) => setFormData({ ...formData, received_time: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Checked Time *</label>
                  <input
                    type="datetime-local"
                    value={formData.checked_time}
                    onChange={(e) => setFormData({ ...formData, checked_time: e.target.value })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fat Category *</label>
                  <select
                    value={formData.fat_category}
                    onChange={(e) => setFormData({ ...formData, fat_category: e.target.value as 'Low' | 'High' | 'Standard' })}
                    required
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="Low">Low Fat</option>
                    <option value="High">High Fat</option>
                    <option value="Standard">Standard</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Fat Percentage *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.fat_percentage}
                    onChange={(e) => setFormData({ ...formData, fat_percentage: e.target.value })}
                    required
                    min="0"
                    max="100"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">SNF Percentage *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.snf_percentage}
                    onChange={(e) => setFormData({ ...formData, snf_percentage: e.target.value })}
                    required
                    min="0"
                    max="100"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Low Fat Quantity (L)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.low_fat_quantity}
                    onChange={(e) => setFormData({ ...formData, low_fat_quantity: e.target.value })}
                    min="0"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">High Fat Quantity (L)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.high_fat_quantity}
                    onChange={(e) => setFormData({ ...formData, high_fat_quantity: e.target.value })}
                    min="0"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Standard Quantity (L)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.standard_quantity}
                    onChange={(e) => setFormData({ ...formData, standard_quantity: e.target.value })}
                    min="0"
                    className="w-full px-4 py-2 rounded-lg border border-gray-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
                  <textarea
                    value={formData.remarks}
                    onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                    rows={3}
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {fatDistributionData.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">Fat Distribution</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={fatDistributionData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={(entry: any) => `${entry.name}: ${(entry.percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {fatDistributionData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}

          {qualityTrendData.length > 0 && (
            <div className="bg-white rounded-xl shadow-sm p-6">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp size={20} className="text-blue-600" />
                <h3 className="text-lg font-semibold text-gray-800">Quality Trends</h3>
              </div>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={qualityTrendData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="fat" stroke="#2563eb" name="Fat %" />
                  <Line type="monotone" dataKey="snf" stroke="#16a34a" name="SNF %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-800">Quality Analysis Entries</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fat Category</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Fat %</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SNF %</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Low Fat (L)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">High Fat (L)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Standard (L)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Remarks</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {puEntries.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-6 py-8 text-center text-gray-500">
                        No quality entries found. Create your first entry to get started.
                      </td>
                    </tr>
                  ) : (
                    puEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(entry.entry_date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span
                            className={`px-2 py-1 text-xs font-semibold rounded-full ${
                              entry.fat_category === 'Low'
                                ? 'bg-red-100 text-red-800'
                                : entry.fat_category === 'High'
                                ? 'bg-green-100 text-green-800'
                                : 'bg-blue-100 text-blue-800'
                            }`}
                          >
                            {entry.fat_category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.fat_percentage}%</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.snf_percentage}%</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.low_fat_quantity || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.high_fat_quantity || '-'}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{entry.standard_quantity || '-'}</td>
                        <td className="px-6 py-4 text-sm text-gray-900">{entry.remarks || '-'}</td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-800">BMC Entries</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Density</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity (L)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cans</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {bmcEntries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
                        No BMC entries found.
                      </td>
                    </tr>
                  ) : (
                    bmcEntries.map((entry) => (
                      <tr key={entry.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {new Date(entry.entry_date).toLocaleDateString()}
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

          <div className="bg-white rounded-xl shadow-sm overflow-hidden">
            <div className="p-6 border-b">
              <h3 className="text-lg font-semibold text-gray-800">CS Entries</h3>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slot</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Quantity (L)</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Cans</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Vehicle</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {csEntries.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="px-6 py-8 text-center text-gray-500">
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
    </div>
  );
}