import api from './api';

export const createBooking = async (payload) => {
  const { data } = await api.post('/bookings', payload);
  return data;
};

export const getUserBookings = async () => {
  const { data } = await api.get('/bookings/user');
  return data;
};

export const getAdminBookings = async (params = {}) => {
  const { data } = await api.get('/bookings/admin', { params });
  return data;
};

export const getBookingsByCar = async (carId) => {
  const { data } = await api.get(`/bookings/car/${carId}`);
  return data;
};

export const cancelBooking = async (id) => {
  const { data } = await api.delete(`/bookings/${id}`);
  return data;
};

export const updateBookingStatus = async (id, status) => {
  const { data } = await api.patch(`/bookings/${id}/status`, { status });
  return data;
};

export const approveBooking = async (id) => {
  const { data } = await api.put(`/bookings/${id}/approve`);
  return data;
};

export const rejectBooking = async (id) => {
  const { data } = await api.put(`/bookings/${id}/reject`);
  return data;
};

export const payBooking = async (id) => {
  const { data } = await api.put(`/bookings/${id}/pay`);
  return data;
};
