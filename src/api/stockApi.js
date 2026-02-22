import api from './axios';

/**
 * Stock and Stock Movement API service functions.
 */

export const getStock = async () => {
    const response = await api.get('/stock');
    return response.data;
};

export const getStockMovements = async () => {
    const response = await api.get('/movements');
    return response.data;
};

export const createStockMovement = async (movementData) => {
    const response = await api.post('/movements', movementData);
    return response.data;
};
