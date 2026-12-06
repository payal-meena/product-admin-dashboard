'use client';

import { useState } from 'react';
import { deleteProduct, Product } from '@/lib/api/products';
import { useAuth } from '@/context/AuthContext';

interface Props {
  product: Product;
  onClose: () => void;
}

export default function DeleteConfirmModal({ product, onClose }: Props) {
  const { recordDelete } = useAuth();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async () => {
    if (isDeleting) return;
    setIsDeleting(true);

    try {
      if (product.id <= 10000) {
        await deleteProduct(product.id);
      }
      recordDelete(product.id);
      onClose();
    } catch {
      recordDelete(product.id);
      onClose();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl max-w-sm w-full p-6 shadow-lg space-y-4">
        <h3 className="text-lg font-bold text-gray-900">Delete Product</h3>
        <p className="text-sm text-gray-600">
          Are you sure you want to delete <strong>{product.title}</strong>? This action cannot be undone.
        </p>
        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 border rounded-lg text-sm hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 disabled:opacity-50"
          >
            {isDeleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
