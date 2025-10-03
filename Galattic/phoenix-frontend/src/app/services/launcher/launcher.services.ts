import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { Observable, map, forkJoin, catchError } from 'rxjs';
import { environment } from 'src/environments/environment';
import { 
  CreationSettings, 
  NetworkResponse, 
  Partner, 
  PartnersResponse, 
  ApiListResponse, 
  BaseNetworkSettings, 
  FacebookNetworkSettings, 
  GoogleDisplayNetworkSettings,
  FBACreationSettings,
  OrganizationUsersResponse,
  Organization,
  Country,
  CountriesResponse,
  BiddingStrategy,
  BiddingStrategiesResponse,
  PublisherPlatform,
  PublisherPlatformsResponse,
  PlatformPosition,
  PlatformPositionsResponse,
  User,
  UsersResponse,
  BusinessManager,
  BusinessManagersResponse,
  Owner } from 'src/app/models/launcher/launcher.model';

@Injectable({
  providedIn: 'root'
})

export class LauncherService {
  
  private baseUrl = environment.baseUrl;
  private headers: HttpHeaders;

  constructor(private http: HttpClient) {
    // Only set content type, the auth token will be added by the interceptor
    this.headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
  }

  getNetworks(): Observable<NetworkResponse[]> {
    return this.http.get<ApiListResponse<NetworkResponse>>(`${this.baseUrl}/core/networks/`, 
      { headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getOwners(): Observable<{id: string, name: string, type: string}[]> {
    return forkJoin({
      organizationUsers: this.http.get<OrganizationUsersResponse>(
        `${this.baseUrl}/organizations/organizations/`,
        { headers: this.headers }
      ),
      users: this.http.get<UsersResponse>(
        `${this.baseUrl}/users/`,
        { headers: this.headers }
      )
    }).pipe(
      map(({ organizationUsers, users }) => [
        ...organizationUsers.results.map(org => ({
          id: org.id,
          name: org.name,
          type: 'organization'
        })),
        ...users.results.map(user => ({
          id: user.id,
          name: user.username,
          type: 'user'
        }))
      ])
    );
  }

  getPartners(ownerId?: string, code?: string): Observable<Partner[]> {
    let params = new HttpParams().set('page_size', '1000');
    if (ownerId) {
      params = params.append('organization__in', ownerId);
    }
    if (code) {
      params = params.append('code', code);
    }
    return this.http.get<PartnersResponse>(
      `${this.baseUrl}/partners/partners/`, 
      { params, headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getCountries(partnerId?: string): Observable<Country[]> {
    let params = new HttpParams();
    if (partnerId) {
      params = params.append('partner__in', partnerId);
    }
    
    return this.http.get<CountriesResponse>(
      `${this.baseUrl}/core/countries/`,
      { params, headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getBiddingStrategies(dealerId?: string): Observable<BiddingStrategy[]> {
    let params = new HttpParams();
    if (dealerId) {
      params = params.append('dealer__in', dealerId);
    }
    
    return this.http.get<BiddingStrategiesResponse>(
      `${this.baseUrl}/networks/bidding-strategies/`,
      { params, headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getBiddingStrategy(id: string): Observable<any> {
    const endpoint = `${this.baseUrl}/networks/bidding-strategies/${id}/`;
    return this.http.get<any>(endpoint, {
      headers: this.headers
    }).pipe(
      catchError(error => {
        console.error('API Error:', error);
        throw error;
      })
    );
  }  

  getFacebookPublisherPlatforms(): Observable<PublisherPlatform[]> {
    return this.http.get<PublisherPlatformsResponse>(
      `${this.baseUrl}/facebook/criterion-publisher-platforms/`,
      { headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getFacebookPlatformPositions(platformIn?: string): Observable<PlatformPosition[]> {
    let params = new HttpParams();
    if(platformIn){
      params = params.append('platform__in', platformIn)
    }
    
    return this.http.get<PlatformPositionsResponse>(
      `${this.baseUrl}/facebook/criterion-publisher-positions/`,
      { params, headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getUsers(): Observable<User[]> {
    return this.http.get<UsersResponse>(
      `${this.baseUrl}/users/`,
      { headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getBusinessManagers(dealerId?: string): Observable<BusinessManager[]> {
    let params = new HttpParams().set('is_active', 'true');
    
    if (dealerId) {
      params = params.append('dealer', dealerId);
    }
    
    return this.http.get<BusinessManagersResponse>(
      `${this.baseUrl}/networks/business-managers/`,
      { params, headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  getCreationSetting(id: string): Observable<any> {
    const endpoint = `${this.baseUrl}/creations/creation-settings/${id}/`;
    return this.http.get<any>(endpoint, {
      headers: this.headers
    }).pipe(
      catchError(error => {
        console.error('API Error:', error);
        throw error;
      })
    );
  }

  getCreationSettings(params: any): Observable<CreationSettings[]> {
    return this.http.get<ApiListResponse<CreationSettings>>(`${this.baseUrl}/creations/creation-settings/`, 
      { params, headers: this.headers }
    ).pipe(
      map(response => response.results)
    );
  }

  createFBASettings(settings: FBACreationSettings): Observable<any> {
    const endpoint = `${this.baseUrl}/creations/fba-creation-settings/`;
    return this.http.post<any>(endpoint, settings, {
      headers: this.headers
    }).pipe(
      catchError(error => {
        console.error('API Error:', error);
        throw error;
      })
    );
  }

  updateCreationSetting(id: string, settings: any): Observable<any> {
    const endpoint = `${this.baseUrl}/creations/creation-settings/${id}/`;
    return this.http.put<any>(endpoint, settings, {
      headers: this.headers
    }).pipe(
      catchError(error => {
        console.error('API Error:', error);
        throw error;
      })
    );
  }

  getFbaCreationSetting(id: string): Observable<any> {
    const endpoint = `${this.baseUrl}/creations/fba-creation-settings/${id}/`;
    return this.http.get<any>(endpoint, {
      headers: this.headers
    }).pipe(
      catchError(error => {
        console.error('API Error:', error);
        throw error;
      })
    );
  }
}  
