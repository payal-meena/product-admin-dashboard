'use client';

import { useState, useEffect } from 'react';
import { CategoryItem } from '@/lib/api/products';

interface Props {
  search: string;
  category: string;
  sortBy: string;
  order: 'asc' | 'desc';
  categories: CategoryItem[];
  onSearchChange: (q: string) => void;
  onCategoryChange: (cat: string) => void;
  onSortChange: (sortBy: string, order: 'asc' | 'desc') => void;
}

export default function ProductFilters({
  search,
  category,
  sortBy,
  order,
  categories,
  onSearchChange,
  onCategoryChange,
  onSortChange,
}: Props) {
  const [inputValue, setInputValue] = useState(search);

  useEffect(() => {
    setInputValue(search);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      const trimmed = inputValue.trim();
      if (trimmed !== search) {
        onSearchChange(trimmed);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [inputValue]);

  return (
    <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-sm flex flex-col lg:flex-row gap-3">
      {/* Search Box with Icon & Clear Button */}
      <div className="relative flex-1">
        <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm">
          🔍
        </span>
        <input
          type="text"
          placeholder="Search products by title..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          className="w-full bg-slate-50/70 border border-slate-200 rounded-xl pl-10 pr-9 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
        />
        {inputValue && (
          <button
            type="button"
            onClick={() => {
              setInputValue('');
              onSearchChange('');
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 text-sm font-bold"
          >
            ✕
          </button>
        )}
      </div>

      {/* Filters Group */}
      <div className="flex flex-wrap sm:flex-nowrap gap-2.5">
        <select
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          className="flex-1 sm:w-48 bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.slug} value={cat.slug}>
              {cat.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value, order)}
          className="flex-1 sm:w-44 bg-slate-50/70 border border-slate-200 rounded-xl px-3.5 py-2.5 text-sm text-slate-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition"
        >
          <option value="">Sort: Featured</option>
          <option value="title">Title</option>
          <option value="price">Price</option>
          <option value="rating">Rating</option>
        </select>

        {sortBy && (
          <button
            type="button"
            onClick={() => onSortChange(sortBy, order === 'asc' ? 'desc' : 'asc')}
            className="px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 text-slate-700 text-sm font-medium transition shrink-0"
          >
            {order === 'asc' ? '↑ Low-High' : '↓ High-Low'}
          </button>
        )}
      </div>
    </div>
  );
}
