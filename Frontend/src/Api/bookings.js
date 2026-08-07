import { get, post, patch } from './client.js';

export const listBookings = (params) => get('/bookings', params).then((data) => data.bookings);
export const getBooking = (id) => get(`/bookings/${id}`).then((data) => data.booking);
export const createBooking = (booking) => post('/bookings', booking).then((data) => data.booking);
export const cancelBooking = (id) => patch(`/bookings/${id}/cancel`).then((data) => data.booking);
