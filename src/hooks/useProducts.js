import { useState, useEffect } from 'react';
import * as productsApi from '../api/productsApi';

/**
 * Custom hook to manage products state and operations.
 */
export const useProducts = () => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const data = await productsApi.getProducts();
            setProducts(data);
            setError(null);
        } catch (err) {
            setError('Failed to load products');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const addProduct = async (productData) => {
        try {
            const newProduct = await productsApi.createProduct(productData);
            setProducts(prev => [newProduct, ...prev]);
            return newProduct;
        } catch (err) {
            throw new Error('Failed to add product');
        }
    };

    const deleteProduct = async (id) => {
        try {
            await productsApi.deleteProduct(id);
            setProducts(prev => prev.filter(p => p.id !== id));
        } catch (err) {
            throw new Error('Failed to delete product');
        }
    };

    return { products, loading, error, fetchProducts, addProduct, deleteProduct };
};
