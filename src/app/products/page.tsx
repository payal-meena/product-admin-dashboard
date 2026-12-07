'use client';

import { useEffect, useState, useMemo, Suspense } from 'react';
import { useSearchParams, useRouter, usePathname } from 'next/navigation';
import axios from 'axios';
import { fetchProducts, fetchCategories, Product, CategoryItem } from '@/lib/api/products';
import { useAuth } from '@/context/AuthContext';
import ProductFilters from '@/components/ProductFilters';
import ProductList from '@/components/ProductList';
import Pagination from '@/components/Pagination';
import ProductFormModal from '@/components/ProductFormModal';
import DeleteConfirmModal from '@/components/DeleteConfirmModal';
import TableSkeleton from '@/components/TableSkeleton';

const ALLOWED_LIMITS =[10, 20, 50];
const ALLOWED_SORTS = ['price', 'rating', 'title'];

function ProductsContent() {
  const { logout, addedProducts, updatedProducts, deletedIds } = useAuth();
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const rawPage = Number(searchParams.get('page'));
  const page = Number.isInteger(rawPage) && rawPage > 0 ? rawPage : 1;

  const rawLimit = Number(searchParams.get('limit'));
  const limit = ALLOWED_LIMITS.includes(rawLimit) ? rawLimit : 10;

  const search = searchParams.get('q') || '';
  const category = search ? '' : searchParams.get('category') || '';

  const rawSort = searchParams.get('sortBy') || '';
  const sortBy = ALLOWED_SORTS.includes(rawSort) ? rawSort : '';
  const order = searchParams.get('order') === 'desc' ? 'desc' : 'asc';

  const [products, setProducts] = useState<Product[]>([]);
  const [total, setTotal] = useState(0);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [deletingProduct, setDeletingProduct] = useState<Product | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const updateUrl = (updates: Record<string, string | null>) => {
    const params = new URLSearchParams(searchParams.toString());
    Object.entries(updates).forEach(([key, value]) => {
      if (!value) params.delete(key);
      else params.set(key, value);
    });
    router.push(`${pathname}?${params.toString()}`);
  };

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch((err) => console.error('Failed to load categories:', err.message));
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError(null);

    const skip = (page - 1) * limit;

    fetchProducts({
      limit,
      skip,
      search,
      category,
      sortBy,
      order,
      signal: controller.signal,
    })
      .then((data) => {
        if (data.total > 0 && skip >= data.total) {
          const lastValidPage = Math.max(1, Math.ceil(data.total / limit));
          updateUrl({ page: String(lastValidPage) });
          return;
        }

        setProducts(data.products);
        setTotal(data.total);
        setLoading(false);
      })
      .catch((err) => {
        if (axios.isCancel(err)) return;
        setError(err.message);
        setLoading(false);
      });

    return () => controller.abort();
  }, [page, limit, search, category, sortBy, order, retryCount]);

  const displayProducts = useMemo(() => {
    let list = products
      .filter((p) => !deletedIds.has(p.id))
      .map((p) => (updatedProducts[p.id] ? { ...p, ...updatedProducts[p.id] } : p));

    if (page === 1 && !search && !category) {
      const visibleAdded = addedProducts.filter((p) => !deletedIds.has(p.id));
      list = [...visibleAdded, ...list];
    }
    return list;
  }, [products, addedProducts, updatedProducts, deletedIds, page, search, category]);

  const localChangesCount =
    addedProducts.length + Object.keys(updatedProducts).length + deletedIds.size;

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900">
      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold shadow-sm">
              P
            </div>
            <div>
              <h1 className="text-base font-bold text-slate-900 leading-none">Product Admin</h1>
              <p className="text-xs text-slate-500 mt-1 hidden sm:block">Catalog & Inventory Manager</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium bg-slate-100 text-slate-600">
              <span className="w-2 h-2 rounded-full bg-emerald-500" />
              emilys
            </span>
            <button
              onClick={() => setIsAddOpen(true)}
              className="bg-indigo-600 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-sm transition"
            >
              + Add Product
            </button>
            <button
              onClick={logout}
              className="border border-slate-200 text-slate-700 px-3.5 py-2 rounded-xl text-sm font-medium hover:bg-slate-100 transition"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        {/* Quick Stats Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Catalog</p>
            <p className="text-2xl font-bold text-slate-900 mt-1">{total} Products</p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Filter</p>
            <p className="text-lg font-semibold text-slate-800 mt-1.5 capitalize truncate">
              {search ? `Search: "${search}"` : category ? category.replace('-', ' ') : 'All Categories'}
            </p>
          </div>
          <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm">
            <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">Session Edits</p>
            <p className="text-2xl font-bold text-indigo-600 mt-1">{localChangesCount}</p>
          </div>
        </div>

        <ProductFilters
          search={search}
          category={category}
          sortBy={sortBy}
          order={order}
          categories={categories}
          onSearchChange={(q) => updateUrl({ q: q || null, category: null, page: '1' })}
          onCategoryChange={(cat) => updateUrl({ category: cat || null, q: null, page: '1' })}
          onSortChange={(s, o) => updateUrl({ sortBy: s || null, order: s ? o : null })}
        />

        {loading ? (
          <TableSkeleton />
        ) : error ? (
          <div className="py-16 text-center bg-white rounded-2xl border border-slate-200/80 space-y-3">
            <p className="text-rose-600 font-medium">{error}</p>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="px-4 py-2 bg-slate-900 text-white rounded-xl text-sm hover:bg-slate-800"
            >
              Retry
            </button>
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-2xl border border-slate-200/80 space-y-2">
            <p className="text-slate-800 font-semibold">No products found</p>
            <p className="text-sm text-slate-500">Try clearing your search or category filter.</p>
          </div>
        ) : (
          <>
            <ProductList
              products={displayProducts}
              onEdit={setEditingProduct}
              onDelete={setDeletingProduct}
            />
            <Pagination
              page={page}
              limit={limit}
              total={total}
              onPageChange={(newPage) => updateUrl({ page: String(newPage) })}
              onLimitChange={(newLimit) => updateUrl({ limit: String(newLimit), page: '1' })}
            />
          </>
        )}
      </main>

      {/* Modals */}
      {(isAddOpen || editingProduct) && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => {
            if (isAddOpen) showToast('New product added to catalog');
            if (editingProduct) showToast('Product changes saved');
            setIsAddOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

      {deletingProduct && (
        <DeleteConfirmModal
          product={deletingProduct}
          onClose={() => {
            showToast('Product removed from catalog');
            setDeletingProduct(null);
          }}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white text-sm font-medium px-4 py-3 rounded-xl shadow-lg flex items-center gap-2">
          <span className="text-emerald-400">✓</span> {toast}
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading dashboard...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
