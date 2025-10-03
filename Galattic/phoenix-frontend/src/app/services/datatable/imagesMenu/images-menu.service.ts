import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment';
import { Observable } from 'rxjs';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class ImagesMenuService {
  private showList: boolean = false;
  selectedKeyword: string;
  private baseUrl = environment.baseUrl;

  private apiImages = `${this.baseUrl}/images/istock/from-keyword/`;
  public apiUpdatedImages = `${this.baseUrl}/images/from-url-with-found-keywords/`;
  private apiKeywords = `${this.baseUrl}/creations/found-keywords/`;
  private apiNetworks = `${this.baseUrl}/core/networks/`;
  private apiPartners = `${this.baseUrl}/partners/partners/`;
  private apiProducts = `${this.baseUrl}/partners/products/`;
  
  constructor(private http: HttpClient) {
    this.showList = localStorage.getItem('token') !== null;
  }

  fetchApiImages(params: string): Observable<any> {
    const keyword = params.split("=")[1];
    console.log("Fetching images for keyword:", keyword);
    this.selectedKeyword = keyword;
    return this.http.post<any>(this.apiImages, { "keyword_name": keyword });
  }

  postApiUpdatedImages(imageUrls: string[], selectedKeywordIds: string[]): Observable<any> {
    const headers = new HttpHeaders({
      'Content-Type': 'application/json'
    });
    const payload = {
      urls: imageUrls,           
      found_keywords: selectedKeywordIds
    };
    console.log("Posting image URLs and keyword:", payload);
    return this.http.post<any>(this.apiUpdatedImages, payload, { headers });
  }
  
  fetchApiKeywords(params:any): Observable<any> {
    // Ensure is_active=true and ad_type=IMAGE are always included
    let queryParams = params;
    if (!queryParams.includes('is_active=true')) {
      queryParams = queryParams ? `${queryParams}&is_active=true` : 'is_active=true';
    }
    if (!queryParams.includes('ad_type=IMAGE')) {
      queryParams = queryParams ? `${queryParams}&ad_type=IMAGE` : 'ad_type=IMAGE';
    }
    
    return this.http.get<any>(`${this.apiKeywords}${queryParams}`);
  }

  fetchApiNetworks(params:any): Observable<any> {
    return this.http.get<any>(this.apiNetworks+params);
  }

  fetchApiPartners(params:any): Observable<any> {
    return this.http.get<any>(this.apiPartners+params);
  }

  fetchApiProducts(params:any): Observable<any> {
    return this.http.get<any>(this.apiProducts+params);
  }

  getUserId(): string | null {
    return localStorage.getItem('uxp');
  }

}
