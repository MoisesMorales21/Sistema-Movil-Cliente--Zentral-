import { Injectable } from '@angular/core';
import { Auth, User, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from '@angular/fire/auth';
import { Firestore, doc, setDoc, getDoc } from '@angular/fire/firestore';
import { onAuthStateChanged } from 'firebase/auth';

// Interfaz para usuario en Firestore
interface Usuario {
  uid: string;
  email: string;
  rol: string;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  constructor(private auth: Auth, private firestore: Firestore) { }
// Registrar usuario con rol
async register(email: string, password: string, rol: string) {
  try {
    const cred = await createUserWithEmailAndPassword(this.auth, email, password);

    if (cred.user) {
      await setDoc(doc(this.firestore, 'usuarios', cred.user.uid), {
        uid: cred.user.uid,
        email,
        rol  // 👈 asegurarse que siempre tenga valor
      });
    }

    return cred;
  } catch (error) {
    console.error('Error en registro:', error);
    throw error;
  }
}

  // Inicio de sesión
  async inicioSesion(email: string, password: string) {
    try {
      const cred = await signInWithEmailAndPassword(this.auth, email, password);

      if (!cred.user) throw new Error('Usuario no encontrado');

      const ref = doc(this.firestore, 'usuarios', cred.user.uid);
      const snapshot = await getDoc(ref);

      if (!snapshot.exists()) {
        throw new Error('No existe el usuario en Firestore');
      }

      const data = snapshot.data() as Usuario;
      return { user: cred.user, rol: data.rol };
    } catch (error: any) {
      console.error('Error en inicio de sesión:', error?.code, error?.message);
      throw new Error(error?.message || 'Error desconocido en inicio de sesión');
    }
  }
  // Usuario actual (observable con callback)
  getCurrentUser(callback: (user: User | null) => void) {
    return onAuthStateChanged(this.auth, callback);
  }

  // Cerrar sesión
  async logout() {
    try {
      return await signOut(this.auth);
    } catch (error) {
      console.error('Error en logout:', error);
      throw error;
    }
  }

  // Obtener rol del usuario desde Firestore
  async getUserRole(uid: string) {
    try {
      const ref = doc(this.firestore, 'usuarios', uid);
      const snapshot = await getDoc(ref);
      return snapshot.exists() ? (snapshot.data() as Usuario).rol : null;
    } catch (error) {
      console.error('Error obteniendo rol:', error);
      return null;
    }
  }
}
