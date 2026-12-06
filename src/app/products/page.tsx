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

const ALLOWED_LIMITS = [10, 20, 50];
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

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b px-6 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold">Product Admin</h1>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsAddOpen(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition"
          >
            + Add Product
          </button>
          <button
            onClick={logout}
            className="border border-gray-300 text-gray-700 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gray-100 transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 space-y-5">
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
          <div className="py-20 text-center text-gray-500">Loading products...</div>
        ) : error ? (
          <div className="py-16 text-center bg-white rounded-xl border space-y-3">
            <p className="text-red-600 font-medium">{error}</p>
            <button
              onClick={() => setRetryCount((c) => c + 1)}
              className="px-4 py-2 bg-gray-900 text-white rounded-lg text-sm hover:bg-gray-800"
            >
              Retry
            </button>
          </div>
        ) : displayProducts.length === 0 ? (
          <div className="py-20 text-center bg-white rounded-xl border text-gray-500">
            No products found.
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

      {(isAddOpen || editingProduct) && (
        <ProductFormModal
          product={editingProduct}
          categories={categories}
          onClose={() => {
            setIsAddOpen(false);
            setEditingProduct(null);
          }}
        />
      )}

      {deletingProduct && (
        <DeleteConfirmModal
          product={deletingProduct}
          onClose={() => setDeletingProduct(null)}
        />
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="p-10 text-center">Loading dashboard...</div>}>
      <ProductsContent />
    </Suspense>
  );
}
