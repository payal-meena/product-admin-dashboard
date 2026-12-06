import api from '../axios';

export interface Product {
    id: number;
    title: string;
    description: string;
    category: string;
    price: number;
    rating: number;
    stock: number;
    thumbnail: string;
    images: string[];
    reviews?: {
        rating: number;
        comment: string;
        reviewerName: string;
        date: string;
    }[];
}

export interface ProductsResponse {
    products: Product[];
    total: number;
    skip: number;
    limit: number;
}

export interface FetchProductsParams {
    limit: number;
    skip: number;
    search?: string;
    category?: string;
    sortBy?: string;
    order?: 'asc' | 'desc';
    signal?: AbortSignal;
}

export const fetchProducts = async ({
    limit,
    skip,
    search,
    category,
    sortBy,
    order,
    signal,
}: FetchProductsParams): Promise<ProductsResponse> => {
    let endpoint = '/products';
    const params: Record<string, string | number> = { limit, skip };

    if (search) {
        endpoint = '/products/search';
        params.q = search;
    } else if (category) {
        endpoint = `/products/category/${encodeURIComponent(category)}`;
    }

    if(sortBy) {
        params.sortBy = sortBy;
        params.order = order || 'asc';
    }

    const { data } = await api.get<ProductsResponse>(endpoint, { params, signal });
    return data;
};

export interface CategoryItem {
    slug: string;
    name: string;
}

export const fetchCategories = async (): Promise<CategoryItem[]> => {
    const { data } = await api.get<CategoryItem[]>(`/products/categories`);
    return data;
};
export const fetchProductById = async (id: string): Promise<Product> => {
  const { data } = await api.get<Product>(`/products/${id}`);
  return data;
};

export const createProduct = async(payload: Partial<Product>): Promise<Product> => {
    const { data } = await api.post<Product>('/products/add', payload);
    return data;
};

export const updateProduct = async (id: number, payload: Partial<Product>): Promise<Product> => {
    const { data } = await api.put<Product>(`/products/${id}`, payload);
    return data;
}

export const deleteProduct = async (id: number): Promise<{id: number; isDeleted: boolean }> => {
    const { data } = await api.delete(`/products/${id}`);
    return data;
};