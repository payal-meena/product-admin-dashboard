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
      <div className="min-h-screen flex items-center justify-center text-gray-500">
        Loading product details...
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center px-4 text-center space-y-4">
        <h1 className="text-3xl font-bold text-gray-900">Product Not Found</h1>
        <p className="text-gray-500 max-w-md">
          The product you are looking for does not exist or may have been removed.
        </p>
        <Link
          href="/products"
          className="px-5 py-2.5 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 transition"
        >
          ← Back to Products
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          href="/products"
          className="inline-flex items-center text-sm font-medium text-blue-600 hover:underline"
        >
          ← Back to Products
        </Link>

        <div className="bg-white rounded-xl border shadow-sm p-6 grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Left: Image Gallery */}
          <div className="space-y-3">
            <div className="bg-gray-50 rounded-xl border p-4 flex items-center justify-center h-80">
              <img
                src={selectedImage || product.thumbnail}
                alt={product.title}
                className="max-h-full max-w-full object-contain"
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedImage(img)}
                    className={`w-16 h-16 rounded-lg border p-1 bg-gray-50 shrink-0 ${
                      selectedImage === img ? 'ring-2 ring-blue-600 border-blue-600' : ''
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <span className="inline-block text-xs uppercase tracking-wide font-semibold px-2.5 py-1 bg-blue-50 text-blue-700 rounded-md">
              {product.category}
            </span>

            <h1 className="text-2xl font-bold text-gray-900">{product.title}</h1>

            <div className="flex items-center gap-4 text-sm text-gray-600">
              <span>⭐ <strong>{product.rating}</strong> rating</span>
              <span>•</span>
              <span>Stock: <strong>{product.stock}</strong> units</span>
            </div>

            <p className="text-3xl font-bold text-gray-900">${product.price.toFixed(2)}</p>

            <p className="text-sm text-gray-600 leading-relaxed pt-2 border-t">
              {product.description}
            </p>
          </div>
        </div>

        <div className="bg-white rounded-xl border shadow-sm p-6 space-y-4">
          <h2 className="text-lg font-bold text-gray-900">
            Customer Reviews ({product.reviews?.length || 0})
          </h2>

          {product.reviews && product.reviews.length > 0 ? (
            <div className="divide-y">
              {product.reviews.map((review, index) => (
                <div key={index} className="py-4 first:pt-0 last:pb-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-medium text-sm text-gray-900">
                      {review.reviewerName}
                    </span>
                    <span className="text-xs text-amber-600 font-medium">
                      {'⭐'.repeat(review.rating)} ({review.rating}/5)
                    </span>
                  </div>
                  <p className="text-sm text-gray-600">{review.comment}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-sm text-gray-500">No reviews available for this product.</p>
          )}
        </div>
      </div>
    </div>
  );
}
