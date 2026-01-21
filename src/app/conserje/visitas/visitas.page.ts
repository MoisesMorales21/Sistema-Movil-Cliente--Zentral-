import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Firestore, collection, collectionData, doc, updateDoc, query, orderBy } from '@angular/fire/firestore';
import { Router, RouterModule } from '@angular/router';

import {
  IonContent, IonCardContent, IonHeader, IonToolbar, IonTitle, IonFooter,
  IonButtons, IonButton, IonIcon, IonCard, IonCardHeader, IonCardTitle,
  IonCardSubtitle, IonGrid, IonRow, IonCol, IonBadge, IonSelect,
  IonSelectOption, IonItem, IonText, IonLabel, IonInput, IonRefresher, IonRefresherContent
} from '@ionic/angular/standalone';

interface RegistroVisita {
  id?: string;
  nombre?: string;
  dni?: string;
  departamento?: string;
  vehiculo?: string;
  tieneVehiculo?: boolean;
  horaEntrada?: any;
  horaSalida?: any;
  origen?: string;
  tipo?: string;
  carro?: string;
  estado?: string;
}

@Component({
  selector: 'app-visitas',
  templateUrl: './visitas.page.html',
  styleUrls: ['./visitas.page.scss'],
  standalone: true,
  imports: [IonRefresherContent, IonRefresher,
    RouterModule, CommonModule, FormsModule,
    IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonButton, IonIcon,
    IonCard, IonCardHeader, IonCardContent, IonCardTitle, IonCardSubtitle, IonGrid,
    IonRow, IonCol, IonBadge, IonSelect, IonSelectOption, IonItem, IonText, IonLabel, IonInput,
  ]
})
export class VisitasPage implements OnInit {

  visitas: RegistroVisita[] = [];
  entradasManual: RegistroVisita[] = [];
  reservas: RegistroVisita[] = [];
  historial: RegistroVisita[] = [];
  visitasActivas: RegistroVisita[] = [];
  visitaSeleccionada?: RegistroVisita;
  filtro = '';
  cargando = true;
  constructor(private firestore: Firestore, private router: Router) { }

  ngOnInit() {
    this.cargarDatos();
  }

  cargarDatos(event?: any) {
    // ✅ Entradas manuales
    const q1 = query(collection(this.firestore, 'entradas'), orderBy('timestamp', 'desc'));
    collectionData(q1, { idField: 'id' }).subscribe(data => {
      this.entradasManual = data.map((d: any) => ({
        ...d,
        nombre: d.nombre || d.nombreVisitante,
        horaEntrada: d.timestamp?.toDate ? d.timestamp.toDate() : d.timestamp,
        horaSalida: d.horaSalida ? (d.horaSalida.toDate ? d.horaSalida.toDate() : d.horaSalida) : null,
        origen: 'Manual',
        tipo: 'Visitante',
        carro: d.tieneVehiculo ? d.vehiculo : 'No',
        estado: d.horaSalida ? 'Finalizado' : 'En curso'
      }));
      this.unirListas();
    });

    // ✅ Visitas QR
    const q2 = query(collection(this.firestore, 'visitas'), orderBy('timestamp', 'desc'));
    collectionData(q2, { idField: 'id' }).subscribe(data => {
      this.visitas = data.map((d: any) => ({
        ...d,
        nombre: d.visitante,
        horaEntrada: d.timestamp?.toDate ? d.timestamp.toDate() : d.timestamp,
        horaSalida: d.horaSalida ? (d.horaSalida.toDate ? d.horaSalida.toDate() : d.horaSalida) : null,
        origen: 'QR Visitante',
        tipo: 'Visitante',
        carro: d.vehiculo || 'No',
        estado: d.horaSalida ? 'Finalizado' : 'En curso'
      }));
      this.unirListas();
    });

    // ✅ Reservas QR
    const q3 = query(collection(this.firestore, 'reservas'), orderBy('timestamp', 'desc'));
    collectionData(q3, { idField: 'id' }).subscribe(data => {
      this.reservas = data.map((d: any) => ({
        ...d,
        nombre: d.departamento,
        horaEntrada: d.timestamp?.toDate ? d.timestamp.toDate() : d.timestamp,
        horaSalida: d.horaSalida ? (d.horaSalida.toDate ? d.horaSalida.toDate() : d.horaSalida) : null,
        origen: 'QR Reserva',
        tipo: d.tipo || 'Reserva',
        carro: d.vehiculo || 'N/A',
        estado: d.horaSalida ? 'Finalizado' : 'En curso'
      }));
      this.unirListas();
    });

    if (event) {
    event.target.complete();
  }
}
  unirListas() {
    this.historial = [...this.entradasManual, ...this.visitas, ...this.reservas];
    this.visitasActivas = this.historial.filter(v => !v.horaSalida);
  }

  registrarManual() {
    this.router.navigate(['/conserje/visitas/registro-manual']);
  }

  escanearQR() {
    this.router.navigate(['/conserje/visitas/escanear-qr']);
  }

  getFiltrados() {
    return this.historial.filter(v =>
      (v.nombre || '').toLowerCase().includes(this.filtro.toLowerCase()) ||
      (v.dni || '').toString().includes(this.filtro)
    );
  }

  async registrarSalida() {
    if (!this.visitaSeleccionada) return;

    const ahora = new Date();
    const coleccion = this.visitaSeleccionada.origen === 'Manual'
      ? 'entradas'
      : this.visitaSeleccionada.origen === 'QR Visitante'
        ? 'visitas'
        : 'reservas';

    const ref = doc(this.firestore, coleccion, this.visitaSeleccionada.id!);

    await updateDoc(ref, {
      horaSalida: ahora,
      estado: 'Finalizado'
    });

    // actualizar pantalla
    this.visitaSeleccionada.horaSalida = ahora;
    this.visitaSeleccionada.estado = 'Finalizado';
    this.visitasActivas = this.historial.filter(v => !v.horaSalida);
    this.visitaSeleccionada = undefined;
  }
}
