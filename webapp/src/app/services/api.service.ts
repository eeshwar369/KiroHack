import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments/environment';
import { Microsite, GenerationRequest, DeploymentResult, ValidationResult } from '../models/microsite.model';

@Injectable({
  providedIn: 'root'
})
export class ApiService {
  private apiUrl = environment.apiUrl;

  constructor(private http: HttpClient) {}

  // Microsite endpoints
  createMicrosite(request: GenerationRequest): Observable<Microsite> {
    return this.http.post<Microsite>(`${this.apiUrl}/microsites`, request);
  }

  getMicrosites(page: number = 1, pageSize: number = 12): Observable<{ microsites: Microsite[], total: number }> {
    const params = new HttpParams()
      .set('page', page.toString())
      .set('pageSize', pageSize.toString());
    return this.http.get<{ microsites: Microsite[], total: number }>(`${this.apiUrl}/microsites`, { params });
  }

  getMicrosite(id: string): Observable<Microsite> {
    return this.http.get<Microsite>(`${this.apiUrl}/microsites/${id}`);
  }

  updateMicrosite(id: string, prompt: string): Observable<Microsite> {
    return this.http.put<Microsite>(`${this.apiUrl}/microsites/${id}`, { prompt });
  }

  deleteMicrosite(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/microsites/${id}`);
  }

  searchMicrosites(query: string, theme?: string, dateFrom?: Date): Observable<Microsite[]> {
    let params = new HttpParams().set('q', query);
    if (theme) params = params.set('theme', theme);
    if (dateFrom) params = params.set('dateFrom', dateFrom.toISOString());
    return this.http.get<Microsite[]>(`${this.apiUrl}/microsites/search`, { params });
  }

  // Deployment endpoints
  deployMicrosite(id: string, provider: 'vercel' | 'netlify'): Observable<DeploymentResult> {
    return this.http.post<DeploymentResult>(`${this.apiUrl}/microsites/${id}/deploy`, { provider });
  }

  getDeployments(id: string): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/microsites/${id}/deployments`);
  }

  rollbackDeployment(id: string): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/microsites/${id}/rollback`, {});
  }

  // Preview endpoints
  getPreview(id: string): Observable<{ previewUrl: string }> {
    return this.http.get<{ previewUrl: string }>(`${this.apiUrl}/microsites/${id}/preview`);
  }

  trackPreviewAnalytics(id: string, event: any): Observable<void> {
    return this.http.post<void>(`${this.apiUrl}/microsites/${id}/preview/analytics`, event);
  }

  savePreviewState(id: string, state: any): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/microsites/${id}/preview/state`, state);
  }

  // Export endpoint
  exportMicrosite(id: string): Observable<{ downloadUrl: string }> {
    return this.http.post<{ downloadUrl: string }>(`${this.apiUrl}/microsites/${id}/export`, {});
  }

  // Validation endpoint
  validateMicrosite(id: string): Observable<ValidationResult> {
    return this.http.get<ValidationResult>(`${this.apiUrl}/microsites/${id}/validate`);
  }
}
