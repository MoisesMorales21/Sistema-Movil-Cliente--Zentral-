import { Component } from '@angular/core';
import { PopoverController, IonicModule } from '@ionic/angular';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { IonList, IonIcon, IonItem } from "@ionic/angular/standalone";

@Component({
  selector: 'app-popover-menu',
  templateUrl: './popover-menu.component.html',
  imports: [IonicModule, CommonModule],

})
export class PopoverMenuComponent {

  constructor(
    private popoverCtrl: PopoverController,
    private router: Router
  ) {}

  async verPerfil() {
    await this.popoverCtrl.dismiss();
    this.router.navigate(['/mi-perfil']);
  }

  async cerrarSesion() {
    await this.popoverCtrl.dismiss();
    this.router.navigate(['/login']);
  }
}