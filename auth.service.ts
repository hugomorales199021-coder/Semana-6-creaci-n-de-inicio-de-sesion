import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'https://localhost:7001/api/auth'; // Ajusta el puerto de tu API

  login(username: string, password: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, { username, password }).pipe(
      tap(response => {
        if (response.token) {
          // Guardamos tanto el nombre de usuario como el token en localStorage
          localStorage.setItem('username', response.username);
          localStorage.setItem('token', response.token);
        }
      })
    );
  }

  // Envía el token al backend para confirmar que no ha expirado ni fue alterado
  validarSesion(): Observable<any> {
    const token = localStorage.getItem('token');
    const headers = new HttpHeaders().set('Authorization', `Bearer ${token}`);
    
    return this.http.get(`${this.apiUrl}/validar-sesion`, { headers });
  }

  obtenerUsuario(): string | null {
    return localStorage.getItem('username');
  }

  logout(): void {
    localStorage.removeItem('username');
    localStorage.removeItem('token');
  }
}
