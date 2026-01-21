import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BrowserQRCodeReader } from '@zxing/browser';
import { Router } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { BarcodeScanner } from '@capacitor-mlkit/barcode-scanning';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonButton, IonCard, IonCardTitle, IonCardHeader, IonCardContent, IonSpinner, IonIcon, IonBackButton, IonButtons } from '@ionic/angular/standalone';

@Component({
  selector: 'app-escanear-qr',
  templateUrl: './escanear-qr.page.html',
  styleUrls: ['./escanear-qr.page.scss'],
  standalone: true,
  imports: [IonButtons, IonBackButton, IonIcon, IonSpinner, IonCardContent, IonCardHeader, IonCardTitle, IonCard, IonButton, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class EscanearQrPage {
escaneando = false;
  datosEscaneados: any = null;
  codeReader: BrowserQRCodeReader | null = null;
  currentStream: MediaStream | null = null;

  constructor(
    private firestore: Firestore,
    private router: Router,
    private toastCtrl: ToastController
  ) {}

  async escanearQR() {
    try {
      this.escaneando = true;
      this.codeReader = new BrowserQRCodeReader();

      const videoInputDevices = await BrowserQRCodeReader.listVideoInputDevices();
      if (videoInputDevices.length === 0) {
        this.mostrarToast('No se detectó cámara disponible.');
        this.escaneando = false;
        return;
      }

      const selectedDeviceId = videoInputDevices[0].deviceId;

      // Obtiene el video HTML para mostrar la cámara
      const videoElem = document.getElementById('video') as HTMLVideoElement;

      // Inicia el stream manualmente
      this.currentStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: selectedDeviceId } }
      });

      videoElem.srcObject = this.currentStream;
      videoElem.play();

      // Decodifica una sola vez desde el video
      const result = await this.codeReader.decodeOnceFromVideoDevice(
        selectedDeviceId,
        'video'
      );

      const contenidoQR = result.getText();
      this.datosEscaneados = JSON.parse(contenidoQR);
      this.escaneando = false;

      // Detiene la cámara
      this.detenerCamara();

      // Buscar en Firebase si existe registro relacionado
      await this.buscarEnFirebase(this.datosEscaneados);

    } catch (error) {
      console.error('Error escaneando en navegador:', error);
      this.mostrarToast('No se pudo escanear el código. Inténtelo nuevamente.');
      this.escaneando = false;
      this.detenerCamara();
    }
  }

  private detenerCamara() {
    if (this.currentStream) {
      this.currentStream.getTracks().forEach(track => track.stop());
      this.currentStream = null;
    }
  }

  async buscarEnFirebase(data: any) {
    try {
      const coleccion = data.tipo === 'Visita' ? 'visitas' : 'reservas';
      const ref = collection(this.firestore, coleccion);
      const q = query(ref, where('departamento', '==', data.departamento));
      const snap = await getDocs(q);

      if (!snap.empty) {
        console.log('Registro encontrado en Firebase:', snap.docs[0].data());
      } else {
        console.warn('No se encontró registro en Firebase.');
      }
    } catch (error) {
      console.error('Error buscando en Firebase:', error);
    }
  }

  async confirmarIngreso() {
    this.mostrarToast('Visita registrada correctamente ✅');
    this.datosEscaneados = null;
    this.router.navigate(['/conserje/visitas']);
  }

  async cancelar() {
    this.detenerCamara();
    this.datosEscaneados = null;
    this.mostrarToast('Escaneo cancelado.');
  }

  private async mostrarToast(mensaje: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2000,
      position: 'bottom'
    });
    toast.present();
  }
}