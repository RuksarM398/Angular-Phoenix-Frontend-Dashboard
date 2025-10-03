import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {
  
  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // Get the token from localStorage
    const token = localStorage.getItem('token');
    
    // If token exists, clone the request and add the Authorization header
    if (token) {
      // Check if the token already has the 'Token ' prefix
      const authToken = token.startsWith('Token ') ? token : `Token ${token}`;
      
      const authReq = request.clone({
        setHeaders: {
          Authorization: authToken
        }
      });
      return next.handle(authReq);
    }
    
    // If no token, proceed with the original request
    return next.handle(request);
  }
} 