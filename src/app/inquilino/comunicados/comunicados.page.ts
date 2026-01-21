import { Component } from '@angular/core';
import { CommonModule, NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { Auth, signOut } from '@angular/fire/auth';
import { PopoverMenuComponent } from './popover-menu.component';
import { Subscription } from 'rxjs';
import { ToastController, NavController, PopoverController } from '@ionic/angular';
import { FormsModule } from '@angular/forms';
import { IonContent, IonCard, IonCardContent, IonItem, IonLabel, IonList, IonButton, IonIcon, IonModal, IonHeader, IonToolbar, IonTitle, IonFooter, IonRow, IonGrid, IonCol, IonButtons } from '@ionic/angular/standalone';
import { addIcons } from 'ionicons';
import { notificationsOutline, checkmarkCircleOutline, alertCircleOutline, receiptOutline, constructOutline, calendarOutline, ellipsisVertical, personCircleOutline, personOutline, logOutOutline } from 'ionicons/icons';
import { RouterModule } from '@angular/router';
import { map, Observable, of } from 'rxjs';
import { Firestore, collection, collectionData} from '@angular/fire/firestore';
 

@Component({
  selector: 'app-comunicados',
  templateUrl: './comunicados.page.html',
  styleUrls: ['./comunicados.page.scss'],
  standalone: true,
  imports: [IonButtons,IonCol, IonGrid, IonRow, IonFooter, IonTitle, IonToolbar, IonHeader,
    CommonModule, FormsModule, RouterModule, NgIf,
    IonContent, IonCard, IonCardContent,
    IonItem, IonLabel, IonList, IonButton, IonIcon, IonModal
  ],
  providers: [PopoverController],
})
export class ComunicadosPage {
  // 🔹 Comunicados
  comunicados: any[] = [];
  comunicadosFiltrados: any[] = [];
  incidenciasFiltradas$: Observable<any[]> | undefined;

  // 🔹 Modal
  mostrarModal = false;
  seleccionado: any = null;
  tipoSeleccionado: 'comunicado' | 'incidencia' | null = null;

  usuarioRol: string = '';
  incidencias: any[] = [];
  subComunicados!: Subscription;
  subIncidencias!: Subscription;
  ultimoConteoComunicados = 0;

  private idsMostrados = new Set<string>();
  private colaBanners: { titulo: string; mensaje: string }[] = [];
  private mostrandoBanner = false;
  private inicializadoComunicados = false;

  private idsIncidenciasMostradas = new Set<string>();
  private colaIncidencias: { titulo: string; mensaje: string }[] = [];
  private mostrandoIncidenciaBanner = false;
  private inicializadoIncidencias = false;


  banner = {
    visible: false,
    titulo: '',
    mensaje: ''
  };

  constructor(private firestore: Firestore,
    private router: Router,
    private auth: Auth,
    private toastController: ToastController,
    private navCtrl: NavController,
    private popoverCtrl: PopoverController
  ) {
    addIcons({ personCircleOutline, ellipsisVertical, personOutline, logOutOutline, notificationsOutline, alertCircleOutline, receiptOutline, constructOutline, calendarOutline, checkmarkCircleOutline });
    this.obtenerRolUsuario();
    this.listenComunicados();
    this.listenIncidencias();
  }



  // 🔹 Obtener rol guardado en login
  obtenerRolUsuario() {
    const usuario = JSON.parse(localStorage.getItem('usuario') || '{}');
    this.usuarioRol = usuario?.rol || '';  // "administrador" o "inquilino"
    console.log('Rol detectado:', this.usuarioRol);
  }

  // 🔹 Cargar comunicados desde Firestore (corregido)
  // 🔥 COMUNICADOS EN TIEMPO REAL
  listenComunicados() {
    const ref = collection(this.firestore, 'comunicados');

    this.subComunicados = collectionData(ref, { idField: 'id' })
      .subscribe((data: any[]) => {

        // Filtrar según rol
        const filtradas = data.filter(c =>
          c.destinatario === this.usuarioRol + 's' || c.destinatario === 'ambos'
        );

        if (!this.inicializadoComunicados) {
          // Primera vez: registrar IDs pero no mostrar
          filtradas.forEach(c => this.idsMostrados.add(c.id));
          this.inicializadoComunicados = true;
        } else {
          // Después: mostrar solo los nuevos
          const nuevos = filtradas.filter(f => !this.idsMostrados.has(f.id));
          nuevos.forEach(nuevo => {
            this.idsMostrados.add(nuevo.id);
            this.mostrarBanner(nuevo.titulo, nuevo.mensaje);
          });
        }

        this.comunicados = data;
        this.comunicadosFiltrados = filtradas;
      });
  }


  mostrarBanner(titulo: string, mensaje: string) {
    this.colaBanners.push({ titulo, mensaje });
    this.mostrarSiguienteBanner();
  }

  private mostrarSiguienteBanner() {
    if (this.mostrandoBanner) return;
    const siguiente = this.colaBanners.shift();
    if (!siguiente) return;

    this.mostrandoBanner = true;
    this.banner.titulo = siguiente.titulo;
    this.banner.mensaje = siguiente.mensaje;
    this.banner.visible = true;

    const audio = new Audio('assets/sounds/notification.mp3');
    audio.play().catch(() => console.log("Sonido bloqueado"));

    if ('vibrate' in navigator) navigator.vibrate(200);

    setTimeout(() => {
      this.banner.visible = false;
      this.mostrandoBanner = false;
      this.mostrarSiguienteBanner(); // Mostrar siguiente en cola
    }, 4000);
  }

  // 🔹 Cargar incidencias desde Firestore
  listenIncidencias() {
    const ref = collection(this.firestore, 'incidencias');

    this.subIncidencias = collectionData(ref, { idField: 'id' })
      .subscribe((data: any[]) => {

        const filtradas = data.filter((inc: any) =>
          Array.isArray(inc.destinatarios) &&
          inc.destinatarios.includes(this.usuarioRol)
        );

        if (!this.inicializadoIncidencias) {
          // Registrar IDs sin mostrar
          filtradas.forEach(i => this.idsIncidenciasMostradas.add(i.id));
          this.inicializadoIncidencias = true;
        } else {
          const nuevas = filtradas.filter(f => !this.idsIncidenciasMostradas.has(f.id));
          nuevas.forEach(nueva => {
            this.idsIncidenciasMostradas.add(nueva.id);
            this.mostrarIncidenciaBanner(nueva.titulo, nueva.descripcion);
          });
        }

        this.incidencias = filtradas;
        this.incidenciasFiltradas$ = of(filtradas);
      });
  }
  mostrarIncidenciaBanner(titulo: string, descripcion: string) {
    // Agregar a la cola
    this.colaIncidencias.push({ titulo, mensaje: descripcion });

    // Intentar mostrar el siguiente
    this.mostrarSiguienteIncidencia();
  }
  private mostrarSiguienteIncidencia() {
    if (this.mostrandoIncidenciaBanner) return;

    const siguiente = this.colaIncidencias.shift();
    if (!siguiente) return;

    this.mostrandoIncidenciaBanner = true;

    this.banner.titulo = siguiente.titulo;
    this.banner.mensaje = siguiente.mensaje;
    this.banner.visible = true;

    // 🔊 Sonido
    const audio = new Audio('assets/sounds/notification.mp3');
    audio.play().catch(() => console.log("Sonido bloqueado"));

    // 📳 Vibración
    if ('vibrate' in navigator) navigator.vibrate(200);

    setTimeout(() => {
      this.banner.visible = false;
      this.mostrandoIncidenciaBanner = false;
      this.mostrarSiguienteIncidencia();  // ← mostrar el siguiente en cola
    }, 4000);
  }


  // 🔹 Abrir modal genérico
  abrirModal(item: any, tipo: 'comunicado' | 'incidencia') {
    this.tipoSeleccionado = tipo;
    this.seleccionado = item;
    this.mostrarModal = true;
  }

  cerrarModal() {
    this.mostrarModal = false;
    this.seleccionado = null;
    this.tipoSeleccionado = null;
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