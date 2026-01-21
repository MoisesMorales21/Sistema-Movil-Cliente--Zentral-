import { Component } from '@angular/core';
import { Subscription } from 'rxjs';
import { PopoverController } from '@ionic/angular';
import { PopoverMenuComponent } from '../comunicados/popover-menu.component';
import { collectionData } from '@angular/fire/firestore';
import {
  IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonButton, IonIcon, IonCard, IonCardHeader,
  IonCardTitle, IonSearchbar, IonGrid, IonRow, IonCol, IonCardContent,
  IonSegment, IonSegmentButton, IonLabel, IonText, IonButtons, IonPopover, IonItem, IonList, IonBadge, IonTextarea
} from '@ionic/angular/standalone';
import { CommonModule } from '@angular/common';
import { getStorage, ref as refStorage, uploadBytes, getDownloadURL } from 'firebase/storage';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { doc, setDoc } from '@angular/fire/firestore';
import { Router } from '@angular/router';
import { Auth, signOut } from '@angular/fire/auth';
import { ToastController, NavController } from '@ionic/angular';
import { Firestore, collection, getDocs, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-recibo',
  templateUrl: './recibo.page.html',
  styleUrls: ['./recibo.page.scss'],
  providers: [PopoverController] ,
  standalone: true,
  imports: [IonTextarea, IonBadge, IonList, IonItem, IonPopover, IonButtons, IonText,
    CommonModule,
    RouterModule,
    FormsModule, // 🔹 Necesario para [(ngModel)]
    IonContent, IonHeader, IonToolbar, IonTitle, IonFooter, IonButton, IonIcon,
    IonCard, IonCardHeader, IonCardTitle, IonSearchbar, IonGrid,
    IonRow, IonCol, IonCardContent, IonSegment, IonSegmentButton, IonLabel
  ]
})
export class ReciboPage {
  solicitudes: any[] = [];
  solicitudesFiltradas: any[] = [];
  filtroEstado: string = 'todos';
  textoBusqueda: string = '';
  modalVisible = false;
  subSolicitudes!: Subscription;


  archivoSeleccionado: File | null = null;
  solicitudSeleccionada: any = null;
  observacionPago: string = '';
  archivoPago: any = null;
  modalStep: 'form' | 'confirm' | 'success' = 'form';

  constructor(private firestore: Firestore,
    private router: Router,
    private toastController: ToastController,
    private auth: Auth,
    private navCtrl: NavController,
    private popoverCtrl: PopoverController
  ) { }

  ionViewWillEnter() {
    this.listenSolicitudes();
  }

  // 🔹 Suscripción en tiempo real
  listenSolicitudes() {
    const ref = collection(this.firestore, 'solicitudes');

    // collectionData devuelve un observable que se actualiza automáticamente
    this.subSolicitudes = collectionData(ref, { idField: 'id' }).subscribe((docs: any[]) => {

      // Convertir fechas si vienen como string
      this.solicitudes = docs.map(doc => {
        if (doc.fechaLimite && typeof doc.fechaLimite === 'string') doc.fechaLimite = new Date(doc.fechaLimite);
        if (doc.fecha && typeof doc.fecha === 'string') doc.fecha = new Date(doc.fecha);
        return doc;
      });

      // Aplicar filtros y búsqueda
      this.aplicarFiltroYBusqueda();

      console.log("🟢 Solicitudes actualizadas en tiempo real:", this.solicitudes);
    });
  }

  // 🔹 Cancelar suscripción al salir de la página
  ionViewWillLeave() {
    if (this.subSolicitudes) this.subSolicitudes.unsubscribe();
  }

  aplicarFiltroYBusqueda() {
    let filtradas = this.filtroEstado === 'todos'
      ? this.solicitudes
      : this.solicitudes.filter(
        s => s.estado?.toLowerCase() === this.filtroEstado.toLowerCase()
      );

    if (this.textoBusqueda.trim() !== '') {
      const termino = this.textoBusqueda.toLowerCase();
      filtradas = filtradas.filter(s =>
        s.descripcion?.toLowerCase().includes(termino) ||
        s.monto?.toString().includes(termino)
      );
    }

    this.solicitudesFiltradas = filtradas;
  }

  onFiltroChange(event: any) {
    this.filtroEstado = event.detail.value;
    this.aplicarFiltroYBusqueda();
  }

  onBuscar(event: any) {
    this.textoBusqueda = event.detail.value;
    this.aplicarFiltroYBusqueda();
  }

  contarPorEstado(estado: string): number {
    if (estado === 'todos') return this.solicitudes.length;
    return this.solicitudes.filter(
      s => s.estado?.toLowerCase() === estado.toLowerCase()
    ).length;
  }

  abrirModal(solicitud: any) {
    this.solicitudSeleccionada = solicitud;
    this.modalVisible = true;
    this.modalStep = 'form'; // Inicia en formulario
  }

  async marcarComoPagado(solicitud: any) {
    // Guardamos temporalmente la solicitud seleccionada
    this.solicitudSeleccionada = solicitud;

    // Limpiamos campos del modal
    this.observacionPago = '';
    this.archivoPago = null;

    // Abrimos modal para adjuntar datos
    this.modalVisible = true;
    this.modalStep = 'form'; // 👉 Primer paso: formulario
  }
  onArchivoSeleccionado(event: any) {
    this.archivoPago = event.target.files[0] || null;
  }
  verArchivo(url: string) {
    if (!url) {
      console.warn("No hay archivo para mostrar.");
      return;
    }

    window.open(url, '_blank');
  }

  async confirmarPago() {
    try {

      const ref = doc(this.firestore, 'solicitudes', this.solicitudSeleccionada.id);

      // Datos a actualizar
      const data: any = {
        estado: 'Pagado',
        observacionInquilino: this.observacionPago || '',
        fechaPago: new Date()
      };

      // Si hay archivo, subimos al Storage
      if (this.archivoPago) {
        const storage = getStorage();
        const ruta = `solicitudes/${this.solicitudSeleccionada.id}/${this.archivoPago.name}`;

        const storageRef = refStorage(storage, ruta);
        await uploadBytes(storageRef, this.archivoPago);

        const url = await getDownloadURL(storageRef);

        // Guardamos evidencia del inquilino
        data.archivoURL_inquilino = url;
      }

      // Guardamos sin borrar lo anterior
      await setDoc(ref, data, { merge: true });

      // Cambiamos modal al mensaje final
      this.modalStep = 'success';

      // Recargamos lista
      this.listenSolicitudes();

    } catch (error) {
      console.error("Error al pagar:", error);
    }
  }



  subirArchivo(event: Event) {
    const input = event.target as HTMLInputElement;

    if (!input.files || input.files.length === 0) {
      console.warn("No se seleccionó ningún archivo");
      return;
    }

    this.archivoSeleccionado = input.files[0];
    console.log("Archivo seleccionado:", this.archivoSeleccionado);
  }

  cerrarModal() {
    this.modalVisible = false;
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
