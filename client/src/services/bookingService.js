import api from './api';

export const createBooking = async (payload) => {
  const { data } = await api.post('/bookings', payload);
  return data;
};

export const getUserBookings = async () => {
  const { data } = await api.get('/bookings/user');
  return data;
};

export const getAdminBookings = async () => {
  const { data } = await api.get('/bookings/admin');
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
