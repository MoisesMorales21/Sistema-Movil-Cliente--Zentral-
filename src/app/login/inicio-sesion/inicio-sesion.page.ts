import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth.service';
import {
  IonContent, IonCard, IonCardContent, IonInput, IonButton
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-inicio-sesion',
  templateUrl: 'inicio-sesion.page.html',
  styleUrls: ['inicio-sesion.page.scss'],
  standalone: true,
  imports: [IonContent, IonCard, IonCardContent, IonInput, IonButton, FormsModule],
})

export class InicioSesionPage {
  email = '';
  password = '';
  alertMessage = '';

  constructor(private auth: AuthService, private router: Router) { }

  async inicioSesion() {
    this.alertMessage = '';
    // Valida que los campos no estén vacíos 
    if (!this.email || !this.password) {
      this.alertMessage = 'Por favor, ingresa email y contraseña.';
      return;
    }
    try {
      const { rol } = await this.auth.inicioSesion(this.email, this.password);

      if (!rol) {
        throw new Error('No se encontró un rol para este usuario');
      }

      // ✅ Guardar datos del usuario logueado en localStorage
      localStorage.setItem('usuario', JSON.stringify({
        email: this.email,
        rol: rol
      }));

      // 🔀 Redirigir según el rol
      if (rol === 'administrador') {
        this.router.navigate(['/admin']);
      } else if (rol === 'conserje') {
        this.router.navigate(['/conserje/visitas']);
      } else if (rol === 'inquilino') {
        this.router.navigate(['/inquilino/recibo']);
      } else {
        throw new Error('Rol desconocido: ' + rol);
      }

    } catch (error: any) {
      console.error(error);
      this.alertMessage = 'Correo o contraseña incorrectos.';
    }
  }

}
