import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})

export class PerformancesService {
  private baseUrl = environment.baseUrl;

  private dailyPerformancesApi = `${this.baseUrl}/performances/daily/`;
  private hourlyPerformancesApi = `${this.baseUrl}/performances/hourly/`;
  private optimizationApi = `${this.baseUrl}/optimizations/optimization-requests/`;
  private apiCountries = `${this.baseUrl}/core/countries/`;
  private apiCurrencyRates = `${this.baseUrl}/core/currency-rates/`;
  private apiNetworks = `${this.baseUrl}/core/networks/`;
  private apiAgencyFeeds = `${this.baseUrl}/partners/agency-feeds/`;
  private apiAgencies = `${this.baseUrl}/partners/agencies/`;
  private apiProducts = `${this.baseUrl}/partners/products/`;
  private apiAccounts = `${this.baseUrl}/networks/accounts/`;
  private apiBiddingstrategies = `${this.baseUrl}/networks/bidding-strategies/`;
  private apiUsers = `${this.baseUrl}/users/`;
  private optimizationRequests = `${this.baseUrl}/optimizations/optimization-requests/`;
  private mainEntityDeleteRequests = `${this.baseUrl}/optimizations/deletion-requests/`;
  private mainEntitiesRequests = `${this.baseUrl}/networks/main-entities/`;

  constructor(private http: HttpClient) { }

  fetchDailyPerformances(params: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const apiUrl = `${this.dailyPerformancesApi}?${params}`;
    return this.http.get<any>(apiUrl, { headers });
  }

  fetchCountries(params: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    
    return this.http.get<any>(this.apiCountries+params,  { headers });
  }

  fetchCurrencyRates(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(this.apiCurrencyRates+params, { headers });
  }

  fetchNetworks(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(this.apiNetworks+params, { headers });
  }

  fetchApiAgencyFeeds(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if(params === ""){
      return this.http.get<any>(this.apiAgencyFeeds+params, { headers });
    }else {
      const apiUrl = `${this.apiAgencyFeeds}?${params}`;
      return this.http.get<any>(apiUrl, { headers });
    }
  }
  fetchApiAgencies(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(this.apiAgencies+params, { headers });
  }

  fetchApiProducts(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if(params === ""){
      return this.http.get<any>(this.apiProducts+params, { headers });
    }else {
      const apiUrl = `${this.apiProducts}?${params}`;
      return this.http.get<any>(apiUrl, { headers });
    }
  }

  fetchApiAccounts(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if(params === ""){
      return this.http.get<any>(this.apiAccounts+params, { headers });
    }else {
      const apiUrl = `${this.apiAccounts}?${params}`;
      return this.http.get<any>(apiUrl, { headers });
    }
  }

  fetchApiBiddingstrategies(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    if(params === ""){
      return this.http.get<any>(this.apiBiddingstrategies+params, { headers });
    }else {
      const apiUrl = `${this.apiBiddingstrategies}?${params}`;
      return this.http.get<any>(apiUrl, { headers });
    }
  }

  fetchApiUsers(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(this.apiUsers+params, { headers });
  }

  fetchPreviousDailyDataById(params:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(`${this.dailyPerformancesApi}?${params}`, { headers });
  }

  fetchPreviousHourlyDataById(id:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(`${this.hourlyPerformancesApi}?${id}`, { headers });
  }

  fetchOptimizationDataById(id:any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.get<any>(`${this.optimizationApi}?${id}`, { headers });
  }

  postOptimizationRequests(payload: any, options?: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const httpOptions = {
      headers: headers,
      ...options
    };

    return this.http.post<any>(this.optimizationRequests, payload, httpOptions);
  }

  deleteMainEntity(mainEntityId: any): Observable<any> {
    const payload = {
      main_entity: mainEntityId,
      message: "MANUAL_DELETION",
    };

    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    return this.http.post<any>(this.mainEntityDeleteRequests, payload, { headers });
  }

  fetchMainEntitiesRequests(params: any): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });

    const apiUrl = `${this.mainEntitiesRequests}?${params}`;
    return this.http.get<any>(apiUrl, { headers });
  }
  
}
