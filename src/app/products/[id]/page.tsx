'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { fetchProductById, Product } from '@/lib/api/products';
import { useAuth } from '@/context/AuthContext';

export default function ProductDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const { addedProducts, updatedProducts, deletedIds } = useAuth();

  const [product, setProduct] = useState<Product | null>(null);
  const [selectedImage, setSelectedImage] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    if (!id) return;

    setLoading(true);
    setNotFound(false);

    const numId = Number(id);

    if (deletedIds.has(numId)) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const localProduct = addedProducts.find((p) => p.id === numId);
    if (localProduct) {
      const merged = { ...localProduct, ...updatedProducts[numId] };
      setProduct(merged);
      setSelectedImage(merged.images?.[0] || merged.thumbnail);
      setLoading(false);
      return;
    }

    fetchProductById(id)
      .then((data) => {
        const merged = { ...data, ...updatedProducts[data.id] };
        setProduct(merged);
        setSelectedImage(merged.images?.[0] || merged.thumbnail);
        setLoading(false);
      })
      .catch(() => {
        setNotFound(true);
        setLoading(false);
      });
  }, [id, addedProducts, updatedProducts, deletedIds]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/70 flex items-center justify-center">
        <div className="w-full max-w-5xl mx-auto p-6 space-y-6 animate-pulse">
          <div className="h-5 w-36 bg-slate-200 rounded" />
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="h-80 bg-slate-100 rounded-xl" />
            <div className="space-y-4">
              <div className="h-6 w-24 bg-slate-100 rounded-full" />
              <div className="h-8 w-3/4 bg-slate-200 rounded" />
              <div className="h-10 w-32 bg-slate-200 rounded" />
              <div className="h-24 bg-slate-100 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="min-h-screen bg-slate-50/70 flex flex-col items-center justify-center px-4 text-center space-y-4">
        <div className="w-14 h-14 rounded-2xl bg-rose-50 text-rose-600 flex items-center justify-center text-2xl font-bold">
          404
        </div>
        <h1 className="text-2xl font-bold text-slate-900">Product Not Found</h1>
        <p className="text-sm text-slate-500 max-w-md">
          The product you are looking for does not exist or may have been removed from the catalog.
        </p>
        <Link
          href="/products"
          className="px-5 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-medium hover:bg-indigo-700 shadow-sm transition"
        >
          ← Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-900 pb-12">
      {/* Sticky Top Bar */}
      <header className="sticky top-0 z-30 bg-white/90 backdrop-blur border-b border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-indigo-600 transition"
          >
            <span>←</span>
            <span>Back to Products</span>
          </Link>
          <span className="text-xs font-mono text-slate-400">Product ID #{product.id}</span>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Main Product Card */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Image Gallery */}
          <div className="space-y-3">
            <div className="bg-slate-50 rounded-2xl border border-slate-200/70 p-6 flex items-center justify-center h-80">
              <img
                src={selectedImage || product.thumbnail}
                alt={product.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-xl border p-1.5 bg-slate-50 shrink-0 transition ${
                      selectedImage === img
                        ? 'ring-2 ring-indigo-600 border-indigo-600 bg-white'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-4">
            <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wide bg-indigo-50 text-indigo-700">
              {product.category.replace('-', ' ')}
            </span>

            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
              {product.title}
            </h1>

            <div className="flex flex-wrap items-center gap-3 text-sm">
              <span className="inline-flex items-center gap-1 font-semibold text-slate-800">
                <span className="text-amber-400">★</span> {product.rating.toFixed(1)}
              </span>
              <span className="text-slate-300">|</span>
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium ${
                  product.stock > 10
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    product.stock > 10 ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                />
                {product.stock} units in stock
              </span>
            </div>

            <div className="pt-1">
              <p className="text-3xl font-bold text-slate-900">${product.price.toFixed(2)}</p>
            </div>

            <div className="pt-4 border-t border-slate-100">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                Description
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">{product.description}</p>
            </div>
          </div>
        </div>

        {/* Customer Reviews */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">
              Customer Reviews ({product.reviews?.length || 0})
            </h2>
          </div>

          {product.reviews && product.reviews.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {product.reviews.map((review, index) => (
                <div
                  key={index}
                  className="p-4 rounded-xl bg-slate-50/70 border border-slate-200/60 space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-sm text-slate-900">
                      {review.reviewerName}
                    </span>
                    <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">
                      ★ {review.rating}/5
                    </span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-slate-500 py-4 text-center bg-slate-50 rounded-xl">
              No reviews available for this product yet.
            </p>
          )}
        </div>
      </main>
    </div>
  );
}
