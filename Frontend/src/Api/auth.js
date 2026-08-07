import { get, post } from './client.js';

export const signUp = (details) => post('/auth/signup', details).then((data) => data.user);
export const login = (email, password) => post('/auth/login', { email, password }).then((data) => data.user);
export const logout = () => post('/auth/logout');
export const currentUser = () => get('/auth/me').then((data) => data.user);
