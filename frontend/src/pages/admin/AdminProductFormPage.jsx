import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { getAdminProductStats } from '../../api/admin.js';
import { createProduct, getProduct, updateProduct } from '../../api/products.js';
import { useToast } from '../../context/ToastContext.jsx';
import AdminPageHeader from '../../components/admin/AdminPageHeader.jsx';
import ErrorAlert from '../../components/ErrorAlert.jsx';
import Spinner from '../../components/Spinner.jsx';

const SUGGESTED_CATEGORIES = [
  'Laptops',
  'Smartphones',
  'Tablets',
  'Headphones',
  'Smart Watches',
  'Monitors',
  'Keyboards',
  'Mouse',
  'Gaming Accessories',
  'Speakers',
  'Computer Accessories',
  'Electronics',
  'Fashion',
  'Home',
  'Books',
  'Sports',
  'Beauty',
  'Grocery',
  'Other'
];

const EMPTY_FORM = {
  name: '',
  description: '',
  price: '',
  quantity: '',
  category: '',
  brand: '',
  imageUrl: ''
};

export default function AdminProductFormPage() {
  const { productId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { push } = useToast();
  const editing = Boolean(productId);

  const [form, setForm] = useState({
    ...EMPTY_FORM,
    category: searchParams.get('category') || ''
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(editing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    getAdminProductStats()
      .then((stats) => {
        if (active) {
          setCategories((stats.categories || []).map((item) => item.name));
        }
      })
      .catch(() => {
        // The catalog can still be edited if the stats endpoint is unavailable.
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!editing) {
      return;
    }

    let active = true;
    setLoading(true);
    setError(null);

    getProduct(productId)
      .then((product) => {
        if (!active) return;
        setForm({
          name: product.name || '',
          description: product.description || '',
          price: String(product.price ?? ''),
          quantity: String(product.quantity ?? ''),
          category: product.category || '',
          brand: product.brand || '',
          imageUrl: product.imageUrl || ''
        });
      })
      .catch((exception) => {
        if (active) setError(exception);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [editing, productId]);

  const categoryOptions = useMemo(
    () => Array.from(new Set([...SUGGESTED_CATEGORIES, ...categories])).sort((a, b) => a.localeCompare(b)),
    [categories]
  );

  const update = (field) => (event) => {
    setForm((current) => ({ ...current, [field]: event.target.value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      description: form.description.trim() || null,
      price: Number(form.price),
      quantity: Number(form.quantity),
      category: form.category.trim(),
      brand: form.brand.trim() || null,
      imageUrl: form.imageUrl.trim() || null
    };

    try {
      if (editing) {
        await updateProduct(productId, payload);
        push('Product updated', 'success');
      } else {
        await createProduct(payload);
        push('Product created', 'success');
      }

      navigate('/admin/products', { replace: true });
    } catch (exception) {
      setError(exception);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Spinner label="Loading product…" />;
  }

  return (
    <div>
      <AdminPageHeader
        title={editing ? `Edit product #${productId}` : 'Add product'}
        subtitle={editing ? 'Update catalog details and inventory.' : 'Create a new catalog item.'}
      >
        <Link to="/admin/products" className="btn btn--ghost">← Back to products</Link>
      </AdminPageHeader>

      <ErrorAlert error={error} title={editing ? 'Could not update product' : 'Could not create product'} />

      <form className="admin-panel admin-form" onSubmit={handleSubmit}>
        <div className="admin-form__grid">
          <label className="admin-form__span">
            Product name
            <input
              required
              maxLength={255}
              value={form.name}
              onChange={update('name')}
              placeholder="e.g. Apple MacBook Air M3"
            />
          </label>

          <label>
            Category
            <input
              required
              list="admin-category-options"
              maxLength={100}
              value={form.category}
              onChange={update('category')}
              placeholder="Laptops"
            />
            <datalist id="admin-category-options">
              {categoryOptions.map((category) => (
                <option key={category} value={category} />
              ))}
            </datalist>
          </label>

          <label>
            Brand
            <input
              maxLength={120}
              value={form.brand}
              onChange={update('brand')}
              placeholder="Apple"
            />
          </label>

          <label>
            Price (INR)
            <input
              type="number"
              required
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={update('price')}
            />
          </label>

          <label>
            Stock quantity
            <input
              type="number"
              required
              min="0"
              step="1"
              value={form.quantity}
              onChange={update('quantity')}
            />
          </label>

          <label className="admin-form__span">
            Image URL
            <input
              type="url"
              maxLength={500}
              value={form.imageUrl}
              onChange={update('imageUrl')}
              placeholder="https://…"
            />
          </label>

          {form.imageUrl && (
            <div className="admin-form__span admin-image-preview">
              <img src={form.imageUrl} alt="Product preview" />
              <span className="muted">Image preview</span>
            </div>
          )}

          <label className="admin-form__span">
            Description
            <textarea
              rows={5}
              maxLength={2000}
              value={form.description}
              onChange={update('description')}
              placeholder="Describe the product, its key features, and specifications."
            />
          </label>
        </div>

        <div className="admin-form__note">
          Availability is derived from stock quantity: 0 means unavailable. Discount pricing is not supported by the
          current product API.
        </div>

        <div className="admin-form__actions">
          <button type="submit" className="btn btn--primary" disabled={saving}>
            {saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
          </button>
          <Link to="/admin/products" className="btn btn--ghost">Cancel</Link>
        </div>
      </form>
    </div>
  );
}
