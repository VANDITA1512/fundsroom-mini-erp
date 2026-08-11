import { useEffect, useState } from 'react';
import axios from 'axios';

interface Props { token: string; }

type Customer = { id: string; name: string; };
type Product = { id: string; name: string; price: number; stock: number; };
type Challan = { id: string; challanNumber: string; customer: Customer; status: string; totalAmount: number; };

const initialItem = { productId: '', quantity: 1 };

export default function ChallansPage({ token }: Props) {
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [challans, setChallans] = useState<Challan[]>([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ ...initialItem }]);
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    try {
      const [customersRes, productsRes, challansRes] = await Promise.all([
        axios.get('http://localhost:4000/api/customers', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:4000/api/products', { headers: { Authorization: `Bearer ${token}` } }),
        axios.get('http://localhost:4000/api/challans', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      setCustomers(customersRes.data);
      setProducts(productsRes.data);
      setChallans(challansRes.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load data');
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleCreate = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post('http://localhost:4000/api/challans', { customerId, items }, { headers: { Authorization: `Bearer ${token}` } });
      setCustomerId('');
      setItems([{ ...initialItem }]);
      loadData();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create challan');
    }
  };

  const updateItem = (index: number, field: string, value: string | number) => {
    const next = [...items];
    next[index] = { ...next[index], [field]: value };
    setItems(next);
  };

  return (
    <div>
      <h2>Challans</h2>
      <div className="card">
        <h3>Create challan</h3>
        <form onSubmit={handleCreate}>
          <div className="form-group">
            <label>Customer</label>
            <select value={customerId} onChange={(e) => setCustomerId(e.target.value)}>
              <option value="">Select</option>
              {customers.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          {items.map((item, index) => (
            <div key={index} className="form-grid" style={{ alignItems: 'end' }}>
              <div className="form-group"><label>Product</label><select value={item.productId} onChange={(e) => updateItem(index, 'productId', e.target.value)}>
                <option value="">Select</option>
                {products.map(p => <option value={p.id} key={p.id}>{p.name}</option>)}
              </select></div>
              <div className="form-group"><label>Quantity</label><input type="number" min="1" value={item.quantity} onChange={(e) => updateItem(index, 'quantity', Number(e.target.value))} /></div>
              {index === items.length - 1 && <button className="button secondary" type="button" onClick={() => setItems([...items, { ...initialItem }])}>Add item</button>}
            </div>
          ))}
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button className="button" type="submit">Create challan</button>
        </form>
      </div>
      <div className="card" style={{ marginTop: 24 }}>
        <h3>Challan list</h3>
        <table className="table">
          <thead><tr><th>Number</th><th>Customer</th><th>Status</th><th>Total</th></tr></thead>
          <tbody>{challans.map(challan => (<tr key={challan.id}><td>{challan.challanNumber}</td><td>{challan.customer.name}</td><td>{challan.status}</td><td>{challan.totalAmount}</td></tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
