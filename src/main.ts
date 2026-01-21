import { bootstrapApplication } from '@angular/platform-browser';
import { RouteReuseStrategy, provideRouter, withPreloading, PreloadAllModules } from '@angular/router';
import { IonicRouteStrategy, provideIonicAngular } from '@ionic/angular/standalone';
import { initializeApp, provideFirebaseApp } from '@angular/fire/app';
import { provideAuth, getAuth } from '@angular/fire/auth';
import { provideFirestore, getFirestore } from '@angular/fire/firestore';
import { provideStorage, getStorage } from '@angular/fire/storage'; // ✅ Soporte para subir imágenes
import { routes } from './app/app.routes';
import { AppComponent } from './app/app.component';
import { environment } from './environments/environment';
import * as allIcons from 'ionicons/icons';
import { addIcons } from 'ionicons';
import {
  receiptOutline,
  constructOutline,
  notificationsOutline,
  calendarOutline,
  bulbOutline,
  waterOutline,
  documentOutline,
  gitNetworkOutline,
  buildOutline,
  volumeHighOutline,
  alarmOutline,
  arrowForwardOutline,
  closeCircleOutline,
  closeOutline,
  peopleOutline,
  alertCircleOutline,
  timeOutline,
  personCircleOutline,

 
} from 'ionicons/icons';

// ✅ Registrar íconos globalmente
addIcons(allIcons);
addIcons({

  'build-outline': buildOutline,
  'volume-high-outline': volumeHighOutline,
  'receipt-outline': receiptOutline,
  'construct-outline': constructOutline,
  'notifications-outline': notificationsOutline,
  'calendar-outline': calendarOutline,
  'bulb-outline': bulbOutline,
  'water-outline': waterOutline,
  'document-outline': documentOutline,
  'git-network-outline': gitNetworkOutline,
  'alarm-outline': alarmOutline,
  'arrow-forward-outline': arrowForwardOutline,
  'close-outline': closeOutline,
  'people-outline': peopleOutline,
  'alert-circle-outline': alertCircleOutline,
  'time-outline': timeOutline,
  'close-circle-outline': closeCircleOutline,
  'person-circle-outline': personCircleOutline
});

// ✅ Inicialización principal
bootstrapApplication(AppComponent, {
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    provideIonicAngular(),
    provideRouter(routes, withPreloading(PreloadAllModules)),

    // 🔥 Configuración completa de Firebase
    provideFirebaseApp(() => initializeApp(environment.firebaseConfig)),
    provideAuth(() => getAuth()),
    provideFirestore(() => getFirestore()),
    provideStorage(() => getStorage()) // ✅ Para subir y mostrar imágenes
  ],
})
.catch(err => console.error('❌ Error al iniciar la app:', err));

