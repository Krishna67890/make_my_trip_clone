import { get } from './client.js';

const resource = (name) => ({
  search: (params) => get(`/${name}`, params).then((data) => data.items),
  byCode: (code) => get(`/${name}/${code}`).then((data) => data.item),
});

export const flights = resource('flights');
export const hotels = resource('hotels');
export const trains = resource('trains');
export const buses = resource('buses');
export const tours = resource('tours');
