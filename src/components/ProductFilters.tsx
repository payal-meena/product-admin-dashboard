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
    <div className="bg-white p-4 rounded-xl border shadow-sm flex flex-col md:flex-row gap-3">
      {/* Search Input */}
      <input
        type="text"
        placeholder="Search products..."
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        className="flex-1 border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />

      {/* Category Filter */}
      <select
        value={category}
        onChange={(e) => onCategoryChange(e.target.value)}
        className="border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
      >
        <option value="">All Categories</option>
        {categories.map((cat) => (
          <option key={cat.slug} value={cat.slug}>
            {cat.name}
          </option>
        ))}
      </select>

      {/* Sort By + Order */}
      <div className="flex gap-2">
        <select
          value={sortBy}
          onChange={(e) => onSortChange(e.target.value, order)}
          className="border rounded-lg px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="">Sort By: Default</option>
          <option value="title">Title</option>
          <option value="price">Price</option>
          <option value="rating">Rating</option>
        </select>

        {sortBy && (
          <button
            type="button"
            onClick={() => onSortChange(sortBy, order === 'asc' ? 'desc' : 'asc')}
            className="border rounded-lg px-3 py-2 text-sm bg-gray-50 hover:bg-gray-100 font-medium"
          >
            {order === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        )}
      </div>
    </div>
  );
}
