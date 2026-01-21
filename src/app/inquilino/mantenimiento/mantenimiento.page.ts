import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { PopoverMenuComponent } from '../comunicados/popover-menu.component';
import { ToastController, NavController, PopoverController } from '@ionic/angular';
import { Router } from '@angular/router';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';
import { Auth, getAuth } from '@angular/fire/auth';
import { Firestore, collection, addDoc, doc, updateDoc, getDoc } from '@angular/fire/firestore';
import {
  IonContent, IonHeader, IonTitle, IonToolbar, IonFooter, IonButtons, IonButton, IonIcon, IonModal,
  IonItem, IonLabel, IonSelect, IonSelectOption, IonGrid, IonRow, IonCol, IonText, IonTextarea, 
} from '@ionic/angular/standalone';
import { signOut } from 'firebase/auth';

@Component({
  selector: 'app-mantenimiento',
  templateUrl: './mantenimiento.page.html',
  styleUrls: ['./mantenimiento.page.scss'],
  standalone: true,
  imports: [
    CommonModule, FormsModule, IonContent, IonHeader, IonTitle, IonToolbar, IonFooter, IonButtons, IonButton, IonIcon, IonModal, IonItem,
    IonLabel, IonSelect, RouterModule, IonTextarea, IonGrid, IonRow, IonText, IonCol, IonSelectOption
  ],
  providers: [PopoverController],
})
export class MantenimientoPage {
  isModalOpen = false;
  tipoSeleccionado: string | null = null;
  subtiposDisponibles: string[] = [];
  subtipoSeleccionado: string | null = null;
  observacion: string = '';
  fotos: File[] = [];

  modalMensaje = {
    visible: false,
    titulo: '',
    mensaje: '',
    icono: '',
    tipo: '' // success | error | warning
  };

  nombreInquilino: string = '';
  departamentoInquilino: string = '';


  constructor(
    private firestore: Firestore,
    private storage: Storage,
    private auth: Auth,
    private router: Router,
    private toastController: ToastController,
    private navCtrl: NavController,
    private popoverCtrl: PopoverController
  ) { }


  openModal(tipo: string) {
    this.tipoSeleccionado = tipo;
    this.isModalOpen = true;

    const subtiposMap: { [key: string]: string[] } = {
      'Luz': ['Cableado', 'Interruptor', 'Foco'],
      'agua': ['Tubería', 'Grifo', 'Tanque'],
      'ascensor': ['Motor', 'Puerta', 'Panel de control'],
      'gas': ['Fuga', 'Válvula', 'Calefacción'],
      'alarma': ['Sensor', 'Sirena', 'Control']
    };

    this.subtiposDisponibles = subtiposMap[tipo] || [];
  }

  closeModal() {
    this.isModalOpen = false;
    this.tipoSeleccionado = null;
    this.subtipoSeleccionado = null;
    this.observacion = '';
    this.fotos = [];
  }

  onFileSelected(event: any) {
    const files = event.target.files;
    if (files) {
      this.fotos = Array.from(files);
    }
  }

  mostrarMensaje(titulo: string, mensaje: string, icono: string, tipo: string) {
    this.modalMensaje = { visible: true, titulo, mensaje, icono, tipo };
  }

  cerrarMensaje() {
    this.modalMensaje.visible = false;
  }

  async subirFotos(uid: string): Promise<string[]> {
    if (this.fotos.length === 0) return [];
    const urls: string[] = [];

    for (const foto of this.fotos) {
      const nombreArchivo = `${Date.now()}_${foto.name}`;
      const storageRef = ref(this.storage, `mantenimientos/${uid}/${nombreArchivo}`);
      await uploadBytes(storageRef, foto);
      const url = await getDownloadURL(storageRef);
      urls.push(url);
    }
    return urls;
  }

  async generarSolicitud() {
    if (!this.tipoSeleccionado) {
      this.mostrarMensaje(
        'Advertencia',
        '⚠️ Debe seleccionar un tipo de mantenimiento.',
        'alert-circle-outline',
        'warning'
      );
      return;
    }

    try {
      const auth = getAuth();
      const usuario = auth.currentUser;

      if (!usuario) {
        this.mostrarMensaje(
          'Error',
          '❌ No se pudo identificar al usuario.',
          'close-circle-outline',
          'error'
        );
        return;
      }

      // Obtener datos adicionales del usuario desde Firestore
      const userDocRef = doc(this.firestore, 'usuarios', usuario.uid);
      const userSnap = await getDoc(userDocRef);

      // Valores por defecto
      let nombre = 'Desconocido';
      let departamento = 'No asignado';
      // Si existe, usar los campos reales que tienes en Firestore
      if (userSnap.exists()) {
        const userData = userSnap.data() as any;
        nombre = userData['nombres'] || nombre;                 // <-- campo CORRECTO
        departamento = userData['numeroDepartamento'] || departamento; // <-- campo CORRECTO
      }

      // Crear documento inicial con estado temporal
      const colRef = collection(this.firestore, 'mantenimiento');
      const nuevoDoc = await addDoc(colRef, { estado: 'subiendo', creadorUID: usuario.uid });

      // Subir fotos y obtener URLs
      const urls = await this.subirFotos(nuevoDoc.id);
      // Obtener fecha en hora de Perú (UTC-5)
      const fechaPeru = new Date().toLocaleString("es-PE", {
        timeZone: "America/Lima",
      });

      // Actualizar documento con todos los datos finales
      await updateDoc(doc(this.firestore, 'mantenimiento', nuevoDoc.id), {
        idSolicitud: nuevoDoc.id,
        tipo: this.tipoSeleccionado,
        subtipo: this.subtipoSeleccionado || 'No especificado',
        observacion: this.observacion || 'Sin observaciones',
         fecha: fechaPeru,
        estado: 'Pendiente',
        imagenes: urls,
        inquilino: nombre,
        departamento: departamento
      });

      this.mostrarMensaje(
        'Éxito',
        '✅ Solicitud enviada correctamente.',
        'checkmark-circle-outline',
        'success'
      );

      this.closeModal();
    } catch (error) {
      console.error('Error al guardar en Firestore:', error);
      this.mostrarMensaje(
        'Error',
        '❌ Error al enviar la solicitud. Intente nuevamente.',
        'close-circle-outline',
        'error'
      );
    }
  }

  verSolicitud() {
    this.router.navigate(['/inquilino/mantenimiento/mis-mantenimientos']);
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

