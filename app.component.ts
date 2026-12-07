import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from './auth.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div style="max-width: 400px; margin: 40px auto; font-family: sans-serif;">
      
      <!-- Vista si NO hay sesión activa -->
      <div *ngIf="!usuarioLogueado">
        <h2>Iniciar Sesión</h2>
        <form (ngSubmit)="iniciarSesion()">
          <div style="margin-bottom: 10px;">
            <label>Usuario:</label><br>
            <input type="text" [(ngModel)]="username" name="username" required>
          </div>
          <div style="margin-bottom: 10px;">
            <label>Contraseña:</label><br>
            <input type="password" [(ngModel)]="password" name="password" required>
          </div>
          <button type="submit">Entrar</button>
        </form>
        <p style="color: red;" *ngIf="error">{{ error }}</p>
      </div>

      <!-- Vista si HAY sesión activa -->
      <div *ngIf="usuarioLogueado">
        <h2>Bienvenido, {{ usuarioLogueado }}</h2>
        <p>Estado en backend: <strong>{{ estadoSesion }}</strong></p>
        
        <button (click)="comprobarBackend()">Validar sesión en .NET</button>
        <button (click)="cerrarSesion()" style="margin-left: 10px;">Cerrar Sesión</button>
      </div>

    </div>
  `
})
export class AppComponent implements OnInit {
  private authService = inject(AuthService);

  username = '';
  password = '';
  usuarioLogueado: string | null = null;
  estadoSesion = 'Pendiente de verificar';
  error = '';

  ngOnInit(): void {
    // Al cargar la app, revisamos si hay un usuario en localStorage y validamos con el backend
    const user = this.authService.obtenerUsuario();
    if (user) {
      this.comprobarBackend();
    }
  }

  iniciarSesion(): void {
    this.error = '';
    this.authService.login(this.username, this.password).subscribe({
      next: (res) => {
        this.usuarioLogueado = res.username;
        this.estadoSesion = 'Sesión iniciada correctamente';
      },
      error: () => {
        this.error = 'Usuario o contraseña inválidos';
      }
    });
  }

  comprobarBackend(): void {
    this.authService.validarSesion().subscribe({
      next: (res) => {
        this.usuarioLogueado = this.authService.obtenerUsuario();
        this.estadoSesion = `Sesión válida (Confirmado por .NET para ${res.usuario})`;
      },
      error: () => {
        // Si el token expiró o es falso, limpiamos localStorage
        this.cerrarSesion();
        this.error = 'Tu sesión expiró o no es válida.';
      }
    });
  }

  cerrarSesion(): void {
    this.authService.logout();
    this.usuarioLogueado = null;
    this.username = '';
    this.password = '';
  }
}
