import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Geolocation } from '@capacitor/geolocation';
import { IonicModule } from '@ionic/angular';
import { RouterModule } from '@angular/router';
import { ToastController } from '@ionic/angular';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
import { Storage, ref, uploadBytes, getDownloadURL } from '@angular/fire/storage';
import { Firestore, collection, addDoc, query, where, orderBy, limit, getDocs, doc, updateDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-asistencia',
  templateUrl: './asistencia.page.html',
  styleUrls: ['./asistencia.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule]
})
export class AsistenciaPage {
  isModalOpen = false;
  formData: any = { tipo: '', inicio: new Date(), observacion: '', evidencia: null };
  userUid: string = '';
  ubicacion = '';
  estadoActual = '';
  ultimaAccion: any = null;
  evidenciaFile: File | null = null;



  constructor(
    private firestore: Firestore,
    private storage: Storage,
    private toastCtrl: ToastController,
    private auth: Auth
  ) {
    onAuthStateChanged(this.auth, user => {
      if (user) {
        this.userUid = user.uid;
      }
    });
  }

  async abrirModal(tipo: string) {
    this.formData = { tipo, inicio: new Date(), observacion: '', evidencia: null };
    this.isModalOpen = true;
    await this.obtenerUbicacion();
  }

  cerrarModal() {
    this.isModalOpen = false;
  }

  async obtenerUbicacion() {
    try {
      const pos = await Geolocation.getCurrentPosition();
      this.ubicacion = `Lat: ${pos.coords.latitude}, Lng: ${pos.coords.longitude}`;
    } catch {
      this.ubicacion = 'No se pudo obtener ubicación';
    }
  }

  capturarEvidencia(event: any) {
    const file = event.target.files[0];
    this.evidenciaFile = file;
  }

  // ✅ GUARDAR ENTRADA O SALIDA
  async guardar() {
    if (this.formData.tipo === 'entrada') {
      await this.guardarEntrada();
    } else {
      await this.guardarSalida();
    }
  }

  // ✅ Registrar ENTRADA
  async guardarEntrada() {
    if (!this.userUid) {
      this.mostrarToast("❌ No se encontró usuario");
      return;
    }
    const data: any = {
      uid: this.userUid,
      tipo: 'entrada',
      horaInicio: new Date(),
      horaFin: null,
      observacion: this.formData.observacion,
      ubicacion: this.ubicacion,
      evidenciaURL: ''
    };

    try {
      if (this.evidenciaFile) {
        const filePath = `asistencias/${Date.now()}_${this.evidenciaFile.name}`;
        const storageRef = ref(this.storage, filePath);
        await uploadBytes(storageRef, this.evidenciaFile);
        data.evidenciaURL = await getDownloadURL(storageRef);
      }

      await addDoc(collection(this.firestore, 'asistencias'), data);

      this.estadoActual = 'entrada';
      this.mostrarToast('✅ Entrada registrada');

      this.isModalOpen = false;

    } catch (error) {
      console.error('Error entrada:', error);
      this.mostrarToast('❌ Error al registrar entrada');
    }
  }

  // ✅ Registrar SALIDA
  async guardarSalida() {
    try {
      // Buscar última entrada sin horaFin
      const q = query(
        collection(this.firestore, 'asistencias'),
        where('horaFin', '==', null),
        orderBy('horaInicio', 'desc'),
        limit(1)
      );

      const querySnap = await getDocs(q);
      if (querySnap.empty) {
        this.mostrarToast('⚠️ No hay entrada registrada');
        return;
      }

      const docRef = querySnap.docs[0].ref;
      const dataEntrada = querySnap.docs[0].data() as any;

      const horaFin = new Date();
      const horas = (horaFin.getTime() - dataEntrada.horaInicio.toDate().getTime()) / (1000 * 60 * 60);

      const updateData: any = {
       uid: dataEntrada.uid || this.userUid,
        horaFin,
        horasTrabajadas: horas.toFixed(2)
      };

      if (this.evidenciaFile) {
        const filePath = `asistencias/${Date.now()}_${this.evidenciaFile.name}`;
        const storageRef = ref(this.storage, filePath);
        await uploadBytes(storageRef, this.evidenciaFile);
        updateData.evidenciaURL = await getDownloadURL(storageRef);
      }

      await updateDoc(docRef, updateData);

      this.estadoActual = 'salida';
      this.mostrarToast(`✅ Salida registrada — ${horas.toFixed(2)} hrs`);
      this.isModalOpen = false;

    } catch (error) {
      console.error('Error salida:', error);
      this.mostrarToast('❌ Error al registrar salida');
    }
  }

  async mostrarToast(mensaje: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2000,
      color: 'success'
    });
    await toast.present();
  }
}
