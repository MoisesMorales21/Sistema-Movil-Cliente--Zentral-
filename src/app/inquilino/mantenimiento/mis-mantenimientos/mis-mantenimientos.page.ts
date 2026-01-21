import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { closeOutline } from 'ionicons/icons';
import { addIcons } from 'ionicons';
import { IonSegment } from '@ionic/angular/standalone';
import { onSnapshot } from 'firebase/firestore';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonText, IonCard, IonBadge, IonCardTitle, IonCardHeader, IonCardContent, IonButtons, IonButton, IonIcon, IonSegmentButton, IonLabel } from '@ionic/angular/standalone';
import { Auth, getAuth } from '@angular/fire/auth';

@Component({
  selector: 'app-mis-mantenimientos',
  templateUrl: './mis-mantenimientos.page.html',
  styleUrls: ['./mis-mantenimientos.page.scss'],
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,              // ✅ necesario para [(ngModel)]
    IonContent,
    IonHeader,
    IonTitle,
    IonToolbar,
    IonText,
    IonCard,
    IonBadge,
    IonCardTitle,
    IonCardHeader,
    IonCardContent,
    IonButtons,
    IonButton,
    IonIcon,
    IonSegment,               // ✅ AGREGA ESTO
    IonSegmentButton,
    IonLabel
  ]
})

export class MisMantenimientosPage implements OnInit {
  mantenimientos: any[] = [];
  mantenimientosFiltrados: any[] = [];
  estadoSeleccionado: string = 'todos';
  cargando = true;
  unsubscribeSnapshot: any;

  constructor(
    private firestore: Firestore,
    private auth: Auth,
    private router: Router
  ) {
    addIcons({ closeOutline });
  }

  ngOnInit() {
    this.obtenerMisMantenimientosTiempoReal();
  }

  ngOnDestroy() {
    if (this.unsubscribeSnapshot) this.unsubscribeSnapshot();
  }

  obtenerMisMantenimientosTiempoReal() {
    const auth = getAuth();
    const usuario = auth.currentUser;

    if (!usuario) {
      this.cargando = false;
      return;
    }

    const colRef = collection(this.firestore, 'mantenimiento');
    const q = query(colRef, where('creadorUID', '==', usuario.uid));

    this.unsubscribeSnapshot = onSnapshot(q, (snapshot) => {
      this.mantenimientos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      this.aplicarFiltro(); // 🔹 Se aplica el filtro actual
      this.cargando = false;
    });
  }

  aplicarFiltro() {
    if (this.estadoSeleccionado === 'todos') {
      this.mantenimientosFiltrados = this.mantenimientos;
    } else {
      this.mantenimientosFiltrados = this.mantenimientos.filter(m => {
        const estado = m.estado?.toLowerCase().trim();
        const filtro = this.estadoSeleccionado.toLowerCase().trim();

        // Aceptar "finalizado" o "completado" como equivalentes
        if (filtro === 'finalizado' || filtro === 'completado') {
          return estado === 'finalizado' || estado === 'completado';
        }
        return estado === filtro;

      }); 
    }
  }
  contarPorEstado(estado: string): number {
    if (estado === 'todos') return this.mantenimientos.length;
    return this.mantenimientos.filter(
      m => m.estado?.toLowerCase() === estado.toLowerCase()
    ).length;
  }

  onFiltroChange(event: any) {
    this.estadoSeleccionado = event.detail.value;
    this.aplicarFiltro();
  }

  getColorPorEstado(estado: string): string {
    switch (estado?.toLowerCase()) {
      case 'pendiente': return 'warning';
      case 'en proceso': return 'medium';
      case 'finalizado': return 'success';
      case 'rechazado': return 'danger';
      default: return 'light';
    }
  }

  cerrarPagina() {
    this.router.navigate(['/inquilino/mantenimiento']);
  }
}