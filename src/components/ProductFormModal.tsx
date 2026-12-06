'use client';

import { useState } from 'react';
import { createProduct, updateProduct, Product, CategoryItem } from '@/lib/api/products';
import { useAuth } from '@/context/AuthContext';

interface Props {
  product: Product | null; 
  categories: CategoryItem[];
  onClose: () => void;
}

export default function ProductFormModal({ product, categories, onClose }: Props) {
  const { recordAdd, recordUpdate } = useAuth();

  const [title, setTitle] = useState(product?.title || '');
  const [category, setCategory] = useState(product?.category || categories[0]?.slug || 'beauty');
  const [price, setPrice] = useState(product ? String(product.price) : '');
  const [stock, setStock] = useState(product ? String(product.stock) : '10');
  const [description, setDescription] = useState(product?.description || '');

  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (title.trim().length < 3) {
      return setError('Title must be at least 3 characters long.');
    }
    const parsedPrice = Number(price);
    if (isNaN(parsedPrice) || parsedPrice <= 0) {
      return setError('Price must be greater than $0.');
    }
    const parsedStock = Number(stock);
    if (isNaN(parsedStock) || parsedStock < 0 || !Number.isInteger(parsedStock)) {
      return setError('Stock must be a valid whole number (0 or more).');
    }

    setError('');
    setIsSubmitting(true);

    const payload = {
      title: title.trim(),
      category: category.trim(),
      price: parsedPrice,
      stock: parsedStock,
      description: description.trim() || 'No description provided.',
      rating: product?.rating ?? 5.0,
      thumbnail: product?.thumbnail ?? 'https://dummyjson.com',
      images: product?.images ?? ['https://dummyjson.com'],
    };

    try {
      if (product) {
        if (product.id <= 10000) {
          await updateProduct(product.id, payload);
        }
        recordUpdate(product.id, payload);
      } else {
        const created = await createProduct(payload);
        recordAdd({ ...created, ...payload });
      }
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to save product.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-xl max-w-md w-full p-6 shadow-lg space-y-4"
      >
        <h2 className="text-lg font-bold text-gray-900">
          {product ? 'Edit Product' : 'Add New Product'}
        </h2>

        {error && (
          <div className="p-2.5 text-sm text-red-700 bg-red-50 border border-red-200 rounded-lg">
            {error}
          </div>
        )}

        <div>
          <label className="block text-sm font-medium mb-1">Title *</label>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Wireless Headphones"
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium mb-1">Price ($) *</label>
            <input
              type="number"
              step="0.01"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="99.99"
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Stock *</label>
            <input
              type="number"
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Category *</label>
          {categories.length > 0 ? (
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {categories.map((c) => (
                <option key={c.slug} value={c.slug}>
                  {c.name}
                </option>
              ))}
            </select>
          ) : (
            <input
              type="text"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full border rounded-lg px-3 py-2 text-sm"
              required
            />
          )}
        </div>

        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Product details..."
            className="w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={isSubmitting}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {isSubmitting ? 'Saving...' : 'Save Product'}
          </button>
        </div>
      </form>
    </div>
  );
}
