import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Subscription } from 'rxjs';
import { collectionData } from '@angular/fire/firestore';
import { doc, getDoc, updateDoc } from '@angular/fire/firestore';
import { IonicModule } from '@ionic/angular';
import { RouterModule, Router } from '@angular/router';
import { AlertController, ToastController } from '@ionic/angular';
import { Auth, onAuthStateChanged, User } from '@angular/fire/auth';
import { Firestore, collection, query, where, getDocs } from '@angular/fire/firestore';

@Component({
  selector: 'app-mi-perfil',
  templateUrl: './mi-perfil.page.html',
  styleUrls: ['./mi-perfil.page.scss'],
  standalone: true,
  imports: [CommonModule, FormsModule, IonicModule, RouterModule]
})
export class MiPerfilPage {
  userData: any = {
    nombres: '',
    correo: '',
    centroTrabajo: '',
    fotoPerfil: '',
    estado: '',
    ultimoLogin: ''
  };
  subAsistencias!: Subscription;


  asistencias: any[] = [];
  resumenAsistencia = {
    diasTrabajados: 0,
    descansos: 0,
    totalHoras: 0
  };

  private userUid: string = '';

  constructor(
    private auth: Auth,
    private firestore: Firestore,
    private alertCtrl: AlertController,
    private toastCtrl: ToastController
    , private router: Router
  ) { }

  ngOnInit() {
    this.obtenerUsuario();
  }


  // 🔹 Obtiene los datos del usuario autenticado
  async obtenerUsuario() {
    onAuthStateChanged(this.auth, async (user: User | null) => {
      if (user) {
        this.userUid = user.uid;
        const userRef = doc(this.firestore, 'usuarios', this.userUid);
        const snap = await getDoc(userRef);

        if (snap.exists()) {
          this.userData = snap.data();
          this.userData.correo = user.email;
          this.userData.ultimoLogin = user.metadata?.lastSignInTime || '';
        }

        await this.listenAsistencias();
      }
    });
  }


  // ✅ Obtener asistencias del usuario
  ionViewWillEnter() {
    this.listenAsistencias();
  }

  listenAsistencias() {
    const asistRef = collection(this.firestore, 'asistencias');
    const q = query(asistRef, where('uid', '==', this.userUid));

    this.subAsistencias = collectionData(q, { idField: 'id' })
      .subscribe((docs: any[]) => {

        this.asistencias = docs.map((data: any) => {

          // Convertir horaInicio
          if (data.horaInicio) {
            if (typeof data.horaInicio.toDate === 'function') {
              data.horaInicio = data.horaInicio.toDate();
            } else {
              data.horaInicio = new Date(data.horaInicio);
            }
          }

          // Convertir horaFin
          if (data.horaFin) {
            if (typeof data.horaFin.toDate === 'function') {
              data.horaFin = data.horaFin.toDate();
            } else {
              data.horaFin = new Date(data.horaFin);
            }
          }

          return data;
        });

        // 👉 Calcular resumen en tiempo real
        this.resumenAsistencia.diasTrabajados =
          this.asistencias.filter(a => a.tipo?.toLowerCase() === 'entrada').length;

        this.resumenAsistencia.descansos =
          this.asistencias.filter(a => a.tipo?.toLowerCase() === 'descanso').length;

        this.resumenAsistencia.totalHoras =
          this.asistencias.reduce((sum, a) => sum + (Number(a.horasTrabajadas) || 0), 0);

        console.log("🟢 Asistencias actualizadas en tiempo real:", this.asistencias);
      });
  }

  ionViewWillLeave() {
    if (this.subAsistencias) this.subAsistencias.unsubscribe();
  }

  // 🔹 Actualiza el perfil del usuario
  async actualizarPerfil() {
    if (!this.userUid) return;

    const userRef = doc(this.firestore, 'usuarios', this.userUid);
    await updateDoc(userRef, {
      nombre: this.userData.nombre,
      torre: this.userData.torre,
      fotoURL: this.userData.fotoURL || '',
    });

    this.mostrarToast('Perfil actualizado correctamente.');
  }
  // 🔹 Cambiar contraseña
  async cambiarPassword() {
    const alert = await this.alertCtrl.create({
      header: 'Cambiar Contraseña',
      message: 'Para cambiar tu contraseña, revisa tu correo electrónico.',
      buttons: ['OK'],
    });
    await alert.present();
  }

  // 🔹 Cerrar sesión
  async cerrarSesion() {
    try {
      await this.auth.signOut();
      this.mostrarToast('Sesión cerrada correctamente.');

      // 🔸 Esperamos un segundo antes de redirigir (opcional, para ver el toast)
      setTimeout(() => {
        this.router.navigate(['/inicio-sesion']);  // ✅ Redirige al login
      }, 1000);

    } catch (error) {
      console.error('Error al cerrar sesión:', error);
    }
  }

  private async mostrarToast(mensaje: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2000,
      color: 'success',
    });
    await toast.present();
  }
}
