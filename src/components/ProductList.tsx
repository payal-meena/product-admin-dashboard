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
      {/* DESKTOP TABLE */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-3.5 px-5">Product</th>
              <th className="py-3.5 px-5">Category</th>
              <th className="py-3.5 px-5">Price</th>
              <th className="py-3.5 px-5">Rating</th>
              <th className="py-3.5 px-5">Inventory</th>
              <th className="py-3.5 px-5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm">
            {products.map((product) => (
              <tr key={product.id} className="group hover:bg-slate-50/80 transition-colors">
                <td className="py-3.5 px-5">
                  <div className="flex items-center gap-3.5">
                    <img
                      src={product.thumbnail}
                      alt={product.title}
                      className="w-12 h-12 rounded-xl object-cover bg-slate-100 border border-slate-200/70 shrink-0"
                    />
                    <div className="min-w-0">
                      <Link
                        href={`/products/${product.id}`}
                        className="font-semibold text-slate-900 group-hover:text-indigo-600 transition-colors line-clamp-1"
                      >
                        {product.title}
                      </Link>
                      <p className="text-xs text-slate-400 mt-0.5">ID #{product.id}</p>
                    </div>
                  </div>
                </td>

                <td className="py-3.5 px-5">
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 capitalize">
                    {product.category.replace('-', ' ')}
                  </span>
                </td>

                <td className="py-3.5 px-5 font-semibold text-slate-900">
                  ${product.price.toFixed(2)}
                </td>

                <td className="py-3.5 px-5">
                  <span className="inline-flex items-center gap-1 text-slate-700 font-medium">
                    <span className="text-amber-400">★</span> {product.rating.toFixed(1)}
                  </span>
                </td>

                <td className="py-3.5 px-5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium ${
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
                    {product.stock} left
                  </span>
                </td>

                <td className="py-3.5 px-5 text-right">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      onClick={() => onEdit(product)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 hover:border-slate-300 transition"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => onDelete(product)}
                      className="px-3 py-1.5 rounded-lg text-xs font-medium text-rose-600 bg-rose-50/60 hover:bg-rose-100 transition"
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* MOBILE CARDS */}
      <div className="grid grid-cols-1 gap-3.5 md:hidden">
        {products.map((product) => (
          <div
            key={product.id}
            className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm space-y-3"
          >
            <div className="flex gap-3.5">
              <img
                src={product.thumbnail}
                alt={product.title}
                className="w-16 h-16 rounded-xl object-cover bg-slate-100 border border-slate-200/70 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <Link
                  href={`/products/${product.id}`}
                  className="font-semibold text-slate-900 hover:text-indigo-600 line-clamp-1"
                >
                  {product.title}
                </Link>
                <span className="inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-slate-100 text-slate-600 capitalize">
                  {product.category.replace('-', ' ')}
                </span>
                <p className="font-bold text-base text-slate-900 mt-1.5">
                  ${product.price.toFixed(2)}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between pt-3 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-3 text-slate-600">
                <span className="font-medium">
                  <span className="text-amber-400">★</span> {product.rating.toFixed(1)}
                </span>
                <span>•</span>
                <span>{product.stock} in stock</span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => onEdit(product)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 text-slate-700 font-medium"
                >
                  Edit
                </button>
                <button
                  onClick={() => onDelete(product)}
                  className="px-2.5 py-1 rounded-lg bg-rose-50 text-rose-600 font-medium"
                >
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
