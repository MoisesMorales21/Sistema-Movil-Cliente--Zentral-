import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { closeOutline } from 'ionicons/icons';
import { Firestore, collection, getDocs } from '@angular/fire/firestore';
import { Auth } from '@angular/fire/auth';
import { addIcons } from 'ionicons';
import { collectionData } from '@angular/fire/firestore';
import { Subscription } from 'rxjs';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonSegmentButton, IonButtons, IonIcon, IonButton, IonLabel, IonText, IonBadge, IonSegment } from '@ionic/angular/standalone';

@Component({
  selector: 'app-mis-reportes',
  templateUrl: './mis-reportes.page.html',
  styleUrls: ['./mis-reportes.page.scss'],
  standalone: true,
  imports: [IonSegment,
    IonBadge,
    IonText,
    IonLabel,
    IonButton,
    IonIcon,
    IonButtons,
    IonSegmentButton,
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    CommonModule,
    FormsModule
  ]
})
export class MisReportesPage {
  incidencias: any[] = [];
  incidenciaFiltrados: any[] = [];
  cargando = true;
  estadoSeleccionado: string = 'todos';
  subIncidencias!: Subscription;

  constructor(
    private firestore: Firestore,
    private auth: Auth,
    private router: Router
  ) {
    addIcons({ closeOutline });
  }


  ionViewWillEnter() {
    this.listenIncidencias();
  }

  listenIncidencias() {
    this.cargando = true;

    const ref = collection(this.firestore, 'incidencias');

    this.subIncidencias = collectionData(ref, { idField: 'id' })
      .subscribe((docs: any[]) => {

        // Guardar incidencias
        this.incidencias = docs;

        // Aplicar filtro inicial
        this.aplicarFiltro();

        this.cargando = false;

        console.log("🟢 Incidencias actualizadas en tiempo real:", this.incidencias);
      }, error => {
        console.error("❌ Error en tiempo real incidencias:", error);
        this.cargando = false;
      });
  }

  ionViewWillLeave() {
    if (this.subIncidencias) this.subIncidencias.unsubscribe();
  }

  onFiltroChange(event: any) {
    this.estadoSeleccionado = event.detail.value;
    this.aplicarFiltro();
  }

  aplicarFiltro() {
    if (this.estadoSeleccionado === 'todos') {
      this.incidenciaFiltrados = [...this.incidencias];
    } else {
      this.incidenciaFiltrados = this.incidencias.filter(
        m => m.estado?.toLowerCase() === this.estadoSeleccionado.toLowerCase()
      );
    }
  }

  contarPorEstado(estado: string): number {
    if (estado === 'todos') return this.incidencias.length;
    return this.incidencias.filter(
      m => m.estado?.toLowerCase() === estado.toLowerCase()
    ).length;
  }

  getColorPorEstado(estado: string): string {
    switch (estado?.toLowerCase()) {
      case 'pendiente': return 'warning';
      case 'en proceso': return 'medium';
      case 'finalizado': return 'success';
      default: return 'light';
    }
  }

  cerrarPagina() {
    this.router.navigate(['/conserje/incidencias']);
  }
}
