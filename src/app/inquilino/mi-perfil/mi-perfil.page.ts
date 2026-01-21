import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ToastController } from '@ionic/angular';
import { onAuthStateChanged } from 'firebase/auth';
import { User } from 'firebase/auth';
import { Auth } from '@angular/fire/auth';
import { Firestore, doc, getDoc } from '@angular/fire/firestore';
import { IonContent, IonHeader, IonTitle, IonToolbar, IonCard, IonCardHeader, IonCardTitle, IonCardSubtitle, IonCardContent, IonButton, IonItem, IonLabel, IonList, IonIcon, IonSpinner, IonButtons, IonBackButton } from '@ionic/angular/standalone';

@Component({
  selector: 'app-mi-perfil',
  templateUrl: './mi-perfil.page.html',
  styleUrls: ['./mi-perfil.page.scss'],
  standalone: true,
  imports: [IonBackButton, IonButtons, IonSpinner, IonIcon, IonList, IonLabel, IonItem, IonCardContent, IonCardTitle, IonCardHeader, IonCard, IonContent, IonHeader, IonTitle, IonToolbar, CommonModule, FormsModule]
})
export class MiPerfilPage implements OnInit {

inquilino: any = null;
  cargando = true;

  constructor(
    private auth: Auth,
    private firestore: Firestore,
    private toastController: ToastController
  ) {}

  ngOnInit() {
    onAuthStateChanged(this.auth, async (user: User | null) => {
      if (user) {
        // 🔹 Consultar datos del inquilino desde Firestore
        const docRef = doc(this.firestore, 'usuarios', user.uid);
        const docSnap = await getDoc(docRef);

        if (docSnap.exists()) {
          this.inquilino = docSnap.data();
        } else {
          console.log('⚠️ No se encontró el documento del inquilino.');
        }
      } else {
        console.log('⚠️ No hay usuario autenticado.');
      }
      this.cargando = false;
    });
  }
}