import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root', 
})
export class AuthService {
  private tokenKey = 'token'; 
  private usernameKey = 'uxp';

  constructor() {}

  /**
   * Simulate login by storing the username and a token.
   * Replace this with real API authentication logic.
   */
  login(username: string, password: string): boolean {
    if (username && password) {
      const fakeToken = btoa(`${username}:${password}`);
      localStorage.setItem(this.usernameKey, username);
      localStorage.setItem(this.tokenKey, fakeToken);
      return true;
    }
    return false;
  }

  /**
   * Get the stored token.
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * Check if the user is authenticated by verifying token existence.
   */
  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  /**
   * Log out by clearing stored credentials.
   */
  logout(): void {
    localStorage.removeItem(this.usernameKey);
    localStorage.removeItem(this.tokenKey);
    window.location.href = '/authentication/login';
  }
}