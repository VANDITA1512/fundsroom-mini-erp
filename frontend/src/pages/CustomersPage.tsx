import { useEffect, useState } from 'react';
import axios from 'axios';

interface Props { token: string; }

type Customer = {
  id: string;
  name: string;
  email: string;
  mobile: string;
  business?: string;
};

const initialForm = { name: '', email: '', mobile: '', business: '', gst: '', type: '', address: '', status: 'active', followUpDate: '', notes: '' };

export default function CustomersPage({ token }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState<string | null>(null);

  const loadCustomers = async () => {
    try {
      const res = await axios.get('http://localhost:4000/api/customers', { headers: { Authorization: `Bearer ${token}` } });
      setCustomers(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load customers');
    }
  };

  useEffect(() => {
    loadCustomers();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post('http://localhost:4000/api/customers', form, { headers: { Authorization: `Bearer ${token}` } });
      setForm(initialForm);
      loadCustomers();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create customer');
    }
  };

  return (
    <div>
      <h2>Customers</h2>
      <div className="card">
        <h3>Add customer</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group"><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label>Email</label><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
            <div className="form-group"><label>Mobile</label><input value={form.mobile} onChange={(e) => setForm({ ...form, mobile: e.target.value })} /></div>
            <div className="form-group"><label>Business</label><input value={form.business} onChange={(e) => setForm({ ...form, business: e.target.value })} /></div>
            <div className="form-group"><label>GST</label><input value={form.gst} onChange={(e) => setForm({ ...form, gst: e.target.value })} /></div>
            <div className="form-group"><label>Type</label><input value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} /></div>
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button className="button" type="submit">Save</button>
        </form>
      </div>
      <div className="card" style={{ marginTop: 24 }}>
        <h3>Customer list</h3>
        <table className="table">
          <thead><tr><th>Name</th><th>Email</th><th>Mobile</th><th>Business</th></tr></thead>
          <tbody>{customers.map(customer => (<tr key={customer.id}><td>{customer.name}</td><td>{customer.email}</td><td>{customer.mobile}</td><td>{customer.business}</td></tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
