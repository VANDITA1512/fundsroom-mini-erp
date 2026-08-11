import { useEffect, useState } from 'react';
import axios from 'axios';

interface Props { token: string; }

type Product = {
  id: string;
  name: string;
  sku: string;
  category?: string;
  price: number;
  stock: number;
  minStock: number;
  warehouse?: string;
};

const initialForm = { name: '', sku: '', category: '', price: 0, stock: 0, minStock: 0, warehouse: '' };

export default function ProductsPage({ token }: Props) {
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState(initialForm);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = async () => {
    try {
      const res = await axios.get('http://localhost:4000/api/products', { headers: { Authorization: `Bearer ${token}` } });
      setProducts(res.data);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to load products');
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    try {
      await axios.post('http://localhost:4000/api/products', form, { headers: { Authorization: `Bearer ${token}` } });
      setForm(initialForm);
      loadProducts();
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to create product');
    }
  };

  return (
    <div>
      <h2>Products</h2>
      <div className="card">
        <h3>Add product</h3>
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group"><label>Name</label><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
            <div className="form-group"><label>SKU</label><input value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} /></div>
            <div className="form-group"><label>Category</label><input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} /></div>
            <div className="form-group"><label>Price</label><input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} /></div>
            <div className="form-group"><label>Stock</label><input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} /></div>
            <div className="form-group"><label>Min Stock</label><input type="number" value={form.minStock} onChange={(e) => setForm({ ...form, minStock: Number(e.target.value) })} /></div>
            <div className="form-group"><label>Warehouse</label><input value={form.warehouse} onChange={(e) => setForm({ ...form, warehouse: e.target.value })} /></div>
          </div>
          {error && <p style={{ color: 'red' }}>{error}</p>}
          <button className="button" type="submit">Save</button>
        </form>
      </div>
      <div className="card" style={{ marginTop: 24 }}>
        <h3>Product list</h3>
        <table className="table">
          <thead><tr><th>Name</th><th>SKU</th><th>Price</th><th>Stock</th><th>Warehouse</th></tr></thead>
          <tbody>{products.map(product => (<tr key={product.id}><td>{product.name}</td><td>{product.sku}</td><td>{product.price}</td><td>{product.stock}</td><td>{product.warehouse}</td></tr>))}</tbody>
        </table>
      </div>
    </div>
  );
}
