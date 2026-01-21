import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { IonImg } from '@ionic/angular/standalone';
import {
 
  IonContent,
  IonButton
} from '@ionic/angular/standalone';

@Component({
  selector: 'app-login',
  templateUrl: 'login.page.html',
  styleUrls: ['login.page.scss'],
  standalone: true,
  imports: [
   
    IonContent,
    IonImg,
    IonButton
  ],
})
export class LoginPage {
  constructor(private router: Router) { }

  ngOnInit() {
    // Redirigir a inicio-sesion después de 3 segundos
    setTimeout(() => {
      this.router.navigate(['/inicio-sesion']);
    }, 3000); // puedes cambiar el tiempo
  }
  irInicioSesion() {
    this.router.navigate(['/inicio-sesion']);
  }


}
