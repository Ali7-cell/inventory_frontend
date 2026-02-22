import { useState, useEffect } from 'react';
import * as stockApi from '../api/stockApi';

/**
 * Custom hook to manage stock state and movements.
 */
export const useStock = () => {
    const [stock, setStock] = useState([]);
    const [movements, setMovements] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    const refreshStock = async () => {
        setLoading(true);
        try {
            const [stockData, movementData] = await Promise.all([
                stockApi.getStock(),
                stockApi.getStockMovements()
            ]);
            setStock(stockData);
            setMovements(movementData);
            setError(null);
        } catch (err) {
            setError('Failed to load stock data');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        refreshStock();
    }, []);

    const adjustStock = async (adjustmentData) => {
        try {
            await stockApi.createStockMovement(adjustmentData);
            await refreshStock(); // Refresh both stock and movements
        } catch (err) {
            throw new Error('Failed to adjust stock');
        }
    };

    return { stock, movements, loading, error, refreshStock, adjustStock };
};
