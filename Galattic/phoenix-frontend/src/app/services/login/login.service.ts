import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, catchError, throwError } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class LoginService {
  private baseUrl = environment.baseUrl;
  private apiUrl = `${this.baseUrl}/users/login/`; 
  private tokenKey = 'token'; 
  private userIdKey = 'uxp';
  private username = 'username' 

  constructor(private http: HttpClient) {}

  /**
   * @param username 
   * @param password 
   * @returns
   */
  login(username: string, password: string): Observable<any> {
    const body = new URLSearchParams();
    body.set('username', username);
    body.set('password', password);

    const headers = new HttpHeaders({
      Accept: 'application/json',
      'Content-Type': 'application/x-www-form-urlencoded',
    });

    return this.http.post<any>(this.apiUrl, body.toString(), { headers }).pipe(
      catchError((error) => {
        console.error('Login error:', error);
        return throwError(() => new Error('Invalid username or password.'));
      })
    );
  }

  /**
   * @param token 
   * @param userId 
   */
  saveUserData(token: string, userId: string, username: string): void {
    localStorage.setItem(this.tokenKey, token);
    localStorage.setItem(this.userIdKey, userId);
    localStorage.setItem(this.username, username);
  }

  /**
   * @returns 
   */
  getToken(): string | null {
    return localStorage.getItem(this.tokenKey);
  }

  /**
   * @returns 
   */
  getUserId(): string | null {
    return localStorage.getItem(this.userIdKey);
  }

  /**
   * @returns 
   */
  getUserName(): string | null {
    return localStorage.getItem(this.username);
  }

  /**
   * @returns True if the user is authenticated, otherwise false.
   */
  isAuthenticated(): boolean {
    return this.getToken() !== null;
  }

  /**
   * Logs out the user by removing the stored token and user ID (uxp) from localStorage.
   */
  logout(): void {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userIdKey);
    window.location.href = '/authentication/login';
  }
}
