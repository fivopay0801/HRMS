import { placeStorage } from './placeStorage';

const TOKEN_KEY = 'token';
const USER_KEY = 'user';

export const authStorage = {
  getToken() {
    const token = placeStorage.get(TOKEN_KEY, '');
    return typeof token === 'string' ? token : '';
  },
  setToken(token) {
    if (!token) {
      return;
    }
    placeStorage.set(TOKEN_KEY, token);
  },
  getUser() {
    return placeStorage.get(USER_KEY, null);
  },
  getRole() {
    const user = this.getUser();
    return String(user?.role || '').toLowerCase();
  },
  isAdmin() {
    return this.isAuthenticated() && this.getRole() === 'admin';
  },
  setUser(userDetails) {
    placeStorage.set(USER_KEY, userDetails);
  },
  clear() {
    placeStorage.remove(TOKEN_KEY);
    placeStorage.remove(USER_KEY);
  },
  isAuthenticated() {
    return Boolean(this.getToken());
  },
};
