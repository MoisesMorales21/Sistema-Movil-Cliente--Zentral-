import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PopoverMenuComponent } from '../comunicados/popover-menu.component';
import { Router } from '@angular/router';
import { Auth, signOut } from '@angular/fire/auth';
import { ToastController, NavController, PopoverController } from '@ionic/angular';
import { Timestamp } from '@angular/fire/firestore';
import { Firestore, collection, addDoc } from '@angular/fire/firestore';
import {
  IonFooter, IonGrid, IonRow, IonCol, IonIcon, IonHeader, IonToolbar, IonTitle, IonContent,
  IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonItem, IonLabel, IonInput, IonButton, IonSelect, IonSelectOption, 
} from '@ionic/angular/standalone';

import QRCode from 'qrcode';
 
@Component({
  selector: 'app-reservas',
  templateUrl: './reservas.page.html',
  styleUrls: ['./reservas.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterModule,
    IonHeader, IonToolbar, IonTitle, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
    IonItem, IonLabel, IonInput, IonButton, IonSelect, IonSelectOption,
    IonFooter, IonGrid, IonRow, IonCol, IonIcon
  ],
  providers: [PopoverController],
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class ReservasPage {
  // Variables de formulario
  visitante = '';
  acompanantes: number | null = null;
  departamento = '';
  fechaVisita?: string;

  espacio = '';
  fechaReserva?: string;
  departamentoReserva = '';

  // Variables de QR
  mostrarQR = false;
  qrData = '';
  qrImagen: string = '';

  constructor(private firestore: Firestore,
    private toastController: ToastController,
    private navCtrl: NavController,
    private popoverCtrl: PopoverController,
    private router: Router,
    private auth: Auth,

  ) { }

  async generarQR(tipo: string) {
    try {
      if (tipo === 'departamento') {
        const visitaData = {
          visitante: this.visitante,
          acompanantes: this.acompanantes,
          departamento: this.departamento,
          fechaVisita: this.fechaVisita
            ? new Date(this.fechaVisita).toISOString()
            : null,
          tipo: 'Visita',
          timestamp: new Date(),
        };

        await addDoc(collection(this.firestore, 'visitas'), visitaData);
        this.qrData = JSON.stringify(visitaData);
      } else {
        const reservaData = {
          espacio: this.espacio,
          fechaReserva: this.fechaReserva
            ? new Date(this.fechaReserva).toISOString()
            : null,
          departamento: this.departamentoReserva,
          tipo: 'Reserva',
          timestamp: new Date(),
        };

        await addDoc(collection(this.firestore, 'reservas'), reservaData);
        this.qrData = JSON.stringify(reservaData);
      }

      // ✅ Generar QR como imagen base64
      this.qrImagen = await QRCode.toDataURL(this.qrData, { width: 250 });
      this.mostrarQR = true;
      console.log('QR generado correctamente');
    } catch (error) {
      console.error('Error al guardar en Firebase:', error);
    }
  }

  descargarQR() {
    if (!this.qrImagen) return;

    const link = document.createElement('a');
    link.href = this.qrImagen;
    link.download = 'qr_registro.png';
    link.click();

    // 🧹 Limpiar después de descargar
    this.limpiarQR();
  }

  compartirWhatsApp() {
    if (!this.qrImagen) return;

    fetch(this.qrImagen)
      .then((res) => res.blob())
      .then((blob) => {
        const archivo = new File([blob], 'qr_registro.png', { type: 'image/png' });

        if (navigator.share) {
          navigator
            .share({
              title: 'Código QR de Registro',
              text: 'Aquí tienes el código QR de tu registro:',
              files: [archivo],
            })
            .then(() => {
              console.log('Compartido correctamente');
              this.limpiarQR();
            })
            .catch((err) => console.error('Error al compartir:', err));
        } else {
          const texto = encodeURIComponent(
            'Aquí tienes el código QR de tu registro: (descárgalo desde la app)'
          );
          window.open(`https://wa.me/?text=${texto}`, '_blank');
          this.limpiarQR();
        }
      });
  }


  limpiarQR() {
    // 🧹 Limpia los datos y oculta el QR
    this.qrImagen = '';
    this.qrData = '';
    this.mostrarQR = false;

    // 🧼 Limpia los campos del formulario
    this.visitante = '';
    this.acompanantes = null;
    this.departamento = '';
    this.fechaVisita = undefined;

    this.espacio = '';
    this.fechaReserva = undefined;
    this.departamentoReserva = '';

    console.log('Formulario y QR limpiados después de compartir o descargar.');
  }
  
    async abrirMenu(ev: any) {
      const popover = await this.popoverCtrl.create({
        component: PopoverMenuComponent,
        event: ev,
        translucent: true
      });
      await popover.present();
    }
  
}