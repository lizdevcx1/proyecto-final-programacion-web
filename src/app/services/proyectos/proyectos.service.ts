import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { URL_SERVICIOS } from '@core/models/config';
import { Observable } from 'rxjs';

export interface UsuarioResumen {
  id: number;
  nombre?: string;
  email?: string;
}

export interface Proyecto {
  id: number;
  nombre: string;
  descripcion: string;
  fecha_creacion: string;
  administrador_id: number;
  administrador?: UsuarioResumen;
  usuarios?: UsuarioResumen[];
}

export interface ProyectoFormData {
  nombre: string;
  descripcion: string;
  administrador_id?: number;
}

export interface AsignarUsuarioProyectoData {
  proyecto_id: number;
  usuario_id: number;
}

@Injectable({
  providedIn: 'root'
})
export class ProyectosService {

  urlBaseServices: string = URL_SERVICIOS;

  constructor(private readonly http: HttpClient) { }

  createProject(projectData: ProyectoFormData): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects/create`;
    return this.http.post<any>(endpoint, projectData);
  }

  updateProject(projectId: number, projectData: ProyectoFormData): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects/update`;
    return this.http.put<any>(endpoint, { id: projectId, ...projectData });
  }

  deleteProject(projectId: number): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects/delete/${projectId}`;
    return this.http.delete<any>(endpoint);
  }

  getAllProjects(filters?: any): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects`;
    const params = new HttpParams({ fromObject: {
      nombre: filters?.name || ''
    } });
    return this.http.get<any>(endpoint, { params });
  }

  getProjectById(projectId: number): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects/${projectId}`;
    return this.http.get<any>(endpoint);
  }

  assignUserToProject(assignData: AsignarUsuarioProyectoData): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects/associate`;
    return this.http.post<any>(endpoint, assignData);
  }

  removeUserFromProject(removeData: AsignarUsuarioProyectoData): Observable<any> {
    const endpoint = `${this.urlBaseServices}/api/v1/projects/disassociate`;
    return this.http.delete<any>(endpoint, { body: removeData });
  }

}
