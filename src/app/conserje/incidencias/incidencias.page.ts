import { Component } from '@angular/core';
import { CommonModule, NgIf, NgFor } from '@angular/common';
import { collectionData } from '@angular/fire/firestore';
import { Firestore, collection, addDoc, getDocs } from '@angular/fire/firestore';
import {
  IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent,
  IonButton, IonModal, IonIcon, IonSelect, IonSelectOption, IonTextarea, IonInput, IonHeader, IonGrid, IonRow, IonCol, IonToolbar, IonButtons, IonTitle, IonItem, IonLabel, IonList, IonFooter
} from '@ionic/angular/standalone';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { Router } from '@angular/router';
import { addIcons } from 'ionicons';
import { Subscription } from 'rxjs';
import { notificationsOutline, checkmarkCircleOutline, alertCircleOutline, buildOutline, volumeHighOutline, peopleOutline, timeOutline, personCircleOutline } from 'ionicons/icons';

interface Incidencia {
  tipo: string;
  subtipo: string;
  prioridad: string;
  descripcion: string;
  fecha?: string;
  remitente?: string;
  destinatarios?: string[];
}

@Component({
  selector: 'app-incidencias',
  templateUrl: './incidencias.page.html',
  styleUrls: ['./incidencias.page.scss'],
  standalone: true,
  imports: [IonFooter, IonList, IonLabel, IonItem, IonTitle, IonButtons, IonToolbar, IonCol, IonRow, IonGrid, IonHeader,
    CommonModule, FormsModule, RouterModule, NgIf, NgFor, IonContent, IonCard, IonCardHeader, IonCardTitle, IonCardContent, IonButton, IonModal, IonIcon, IonSelect, IonSelectOption, IonTextarea, IonInput
  ]
})
export class IncidenciasPage {

  /* ======== INCIDENCIAS ======== */
  isModalOpen = false;
  successModal = false;
  formData: Incidencia = { tipo: '', subtipo: '', prioridad: '', descripcion: '' };
  subtipos: string[] = [];
  incidencias: Incidencia[] = [];

  /* ======== COMUNICADOS ======== */
  comunicados: any[] = [];
  comunicadosFiltrados: any[] = [];
  mostrarModal = false;
  comunicadoSeleccionado: any = null;
  subComunicados!: Subscription;


  constructor(private firestore: Firestore
    , private router: Router
  ) {
    addIcons({ buildOutline, volumeHighOutline, alertCircleOutline, checkmarkCircleOutline, notificationsOutline, peopleOutline, timeOutline, personCircleOutline });
    this.listenComunicados();
  }

  /* --------- INCIDENCIAS --------- */
  abrirModal(tipo: string) {
    this.isModalOpen = true;

    if (tipo === 'daño') {
      this.formData.tipo = 'Daño';
      this.subtipos = ['Ascensores', 'Puertas', 'Luces', 'Otros'];
    } else if (tipo === 'ruido') {
      this.formData.tipo = 'Ruido';
      this.subtipos = ['Música fuerte', 'Fiestas', 'Otros'];
    } else if (tipo === 'emergencia') {
      this.formData.tipo = 'Emergencia';
      this.subtipos = ['Incendios', 'Robos', 'Accidentes'];
    }

    this.formData.subtipo = this.subtipos[0] || '';
  }

  cerrarModal() {
    this.isModalOpen = false;
    this.formData = { tipo: '', subtipo: '', prioridad: '', descripcion: '' };
  }

  async guardarIncidencia() {
    if (!this.formData.tipo || !this.formData.prioridad || !this.formData.descripcion) return;

    const nuevaIncidencia = {
      ...this.formData,
      fecha: new Date().toISOString(),
      remitente: 'conserje',
      destinatarios: ['administrador', 'inquilino'],
      estado: 'pendiente'
    };

    // Guardar en Firestore
    await addDoc(collection(this.firestore, 'incidencias'), nuevaIncidencia);
    this.incidencias.push(nuevaIncidencia);

    console.log('✅ Incidencia enviada a administrador e inquilinos:', nuevaIncidencia);

    this.isModalOpen = false;
    this.successModal = true;

    setTimeout(() => this.successModal = false, 2000);
    this.formData = { tipo: '', subtipo: '', prioridad: '', descripcion: '' };

  }

  /* --------- COMUNICADOS --------- */
  ionViewWillEnter() {
    this.listenComunicados();
  }

  listenComunicados() {
    const ref = collection(this.firestore, 'comunicados');

    // Suscripción a cambios en tiempo real
    this.subComunicados = collectionData(ref, { idField: 'id' })
      .subscribe((docs: any[]) => {

        // Guardamos todos
        this.comunicados = docs;

        // Filtrar solo los dirigidos al conserje o ambos
        this.comunicadosFiltrados = docs.filter(c =>
          c.destinatario === 'conserjes' || c.destinatario === 'ambos'
        );

        console.log("🟢 Comunicados en tiempo real:", this.comunicadosFiltrados);
      });
  }

  // Cancelar suscripción para evitar fugas de memoria
  ionViewWillLeave() {
    if (this.subComunicados) this.subComunicados.unsubscribe();
  }
  abrirComunicado(comunicado: any) {
    this.comunicadoSeleccionado = comunicado;
    this.mostrarModal = true;
  }

  cerrarComunicado() {
    this.mostrarModal = false;
    this.comunicadoSeleccionado = null;
  }

  verSolicitud() {
    this.router.navigate(['/conserje/incidencias/mis-reportes']);
  }
}
