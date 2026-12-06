'use client';

import Link from 'next/link';
import { Product } from '@/lib/api/products';

interface Props {
  products: Product[];
  onEdit: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export default function ProductList({ products, onEdit, onDelete }: Props) {
  return (
    <>
      <div className="hidden md:block bg-white rounded-xl border overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-50 border-b text-xs uppercase text-gray-500">
            <tr>
              <th className="p-4">Product</th>
              <th className="p-4">Category</th>
              <th className="p-4">Price</th>
              <th className="p-4">Rating</th>
              <th className="p-4">Stock</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y text-sm">
            {products.map((product) => (
              <tr key={product.id} className="hover:bg-gray-50 transition">
                <td className="p-4 flex items-center gap-3">
                  <img
                    src={product.thumbnail}
                    alt={product.title}
                    className="w-12 h-12 rounded-lg object-cover bg-gray-100 border"
                  />
                  <Link
                    href={`/products/${product.id}`}
                    className="font-medium text-blue-600 hover:underline"
                  >
                    {product.title}
                  </Link>
                </td>
                <td className="p-4 capitalize text-gray-600">{product.category}</td>
                <td className="p-4 font-semibold">${product.price.toFixed(2)}</td>
                <td className="p-4">⭐ {product.rating}</td>
                <td className="p-4">
                  <span
                    className={`px-2 py-1 rounded text-xs font-medium ${
                      product.stock > 10
                        ? 'bg-green-50 text-green-700'
                        : 'bg-amber-50 text-amber-700'
                    }`}
                  >
                    {product.stock} in stock
                  </span>
                </td>
                <td className="p-4 text-right space-x-3">
                  <button
                    onClick={() => onEdit(product)}
                    className="text-blue-600 hover:underline font-medium"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(product)}
                    className="text-red-600 hover:underline font-medium"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="grid grid-cols-1 gap-4 md:hidden">
        {products.map((product) => (
          <div key={product.id} className="bg-white p-4 rounded-xl border shadow-sm space-y-3">
            <div className="flex gap-3">
              <img
                src={product.thumbnail}
                alt={product.title}
                className="w-16 h-16 rounded-lg object-cover bg-gray-100 border"
              />
              <div className="flex-1">
                <Link
                  href={`/products/${product.id}`}
                  className="font-semibold text-blue-600 hover:underline"
                >
                  {product.title}
                </Link>
                <p className="text-xs text-gray-500 capitalize mt-0.5">{product.category}</p>
                <p className="font-bold text-base mt-1">${product.price.toFixed(2)}</p>
              </div>
            </div>
            <div className="flex items-center justify-between text-xs text-gray-600 pt-2 border-t">
              <span>⭐ {product.rating} • Stock: {product.stock}</span>
              <div className="space-x-3 font-medium">
                <button onClick={() => onEdit(product)} className="text-blue-600">
                  Edit
                </button>
                <button onClick={() => onDelete(product)} className="text-red-600">
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
