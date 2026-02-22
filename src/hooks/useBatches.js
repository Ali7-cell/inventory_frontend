import { useState, useEffect, useCallback } from 'react';
import api from '../api/axios';

export const useBatches = () => {
    const [batches, setBatches] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchBatches = useCallback(async () => {
        setLoading(true);
        try {
            const response = await api.get('/batches');
            setBatches(response.data);
            setError(null);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to fetch batches');
        } finally {
            setLoading(false);
        }
    }, []);

    const addBatch = async (batchData) => {
        try {
            // Note: Backend now handles atomic stock initialization
            const response = await api.post('/batches', batchData);
            setBatches(prev => [...prev, response.data]);
            return response.data;
        } catch (err) {
            throw new Error(err.response?.data?.error || 'Failed to add batch');
        }
    };

    useEffect(() => {
        fetchBatches();
    }, [fetchBatches]);

    return { batches, loading, error, addBatch, refreshBatches: fetchBatches };
};
