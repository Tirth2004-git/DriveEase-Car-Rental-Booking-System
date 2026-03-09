import api from './api';

export const getCars = async (params = {}) => {
  const { data } = await api.get('/cars', { params });
  return data;
};

export const getCarById = async (id) => {
  const { data } = await api.get(`/cars/${id}`);
  return data;
};

export const createCar = async (payload) => {
  const { data } = await api.post('/cars', payload);
  return data;
};

export const updateCar = async (id, payload) => {
  const { data } = await api.put(`/cars/${id}`, payload);
  return data;
};

export const deleteCar = async (id) => {
  const { data } = await api.delete(`/cars/${id}`);
  return data;
};

export const toggleCarAvailability = async (id) => {
  const { data } = await api.patch(`/cars/${id}/availability`);
  return data;
};
