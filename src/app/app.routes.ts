import { Routes } from '@angular/router';

export const routes: Routes = [

  {
    path: 'login',
    loadComponent: () => import('./login/login.page').then(m => m.LoginPage)
  },
  {
    path: '',
    redirectTo: 'login',
    pathMatch: 'full',
  },

  {
    path: 'inicio-sesion',
    loadComponent: () => import('./login/inicio-sesion/inicio-sesion.page').then(m => m.InicioSesionPage)
  },

  {
    path: 'inquilino',
    children: [
      {
        path: '',
        loadComponent: () => import('./inquilino/inquilino.page').then(m => m.InquilinoPage)
      },
      {
        path: 'recibo',
        loadComponent: () => import('./inquilino/recibo/recibo.page').then(m => m.ReciboPage)
      },
      {
        path: 'mantenimiento',
        children: [
          {
            path: '',
            loadComponent: () => import('./inquilino/mantenimiento/mantenimiento.page').then(m => m.MantenimientoPage)
          },
          {
            path: 'mis-mantenimientos',
            loadComponent: () => import('./inquilino/mantenimiento/mis-mantenimientos/mis-mantenimientos.page').then(m => m.MisMantenimientosPage)
          },
        ]
      },

      {
        path: 'reservas',
        loadComponent: () => import('./inquilino/reservas/reservas.page').then(m => m.ReservasPage)
      },
      {
        path: 'comunicados',
        loadComponent: () => import('./inquilino/comunicados/comunicados.page').then(m => m.ComunicadosPage)
      },

    ]
  },
  {
    path: 'conserje',
    children: [
      {
        path: '',
        loadComponent: () => import('./conserje/conserje.page').then(m => m.ConserjePage)
      },
      {
        path: 'visitas',
        children: [
          {
            path: '',
            loadComponent: () => import('./conserje/visitas/visitas.page').then(m => m.VisitasPage)
          },
          {
            path: 'registro-manual',
            loadComponent: () => import('./conserje/visitas/registro-manual/registro-manual.page').then(m => m.RegistroManualPage)
          },
          {
            path: 'escanear-qr',
            loadComponent: () => import('./conserje/visitas/escanear-qr/escanear-qr.page').then(m => m.EscanearQrPage)
          },

        ]
      },
      {
        path: 'incidencias',
        children: [
          {
            path: '',
            loadComponent: () => import('./conserje/incidencias/incidencias.page').then(m => m.IncidenciasPage)
          },
          {
            path: 'mis-reportes',
            loadComponent: () => import('./conserje/incidencias/mis-reportes/mis-reportes.page').then(m => m.MisReportesPage)
          },
        ]
      },

      {
        path: 'asistencia',
        loadComponent: () => import('./conserje/asistencia/asistencia.page').then(m => m.AsistenciaPage)
      },
      {
        path: 'mi-perfil',
        loadComponent: () => import('./conserje/mi-perfil/mi-perfil.page').then(m => m.MiPerfilPage)
      },
    ]
  },
  {
    path: 'mi-perfil',
    loadComponent: () => import('./inquilino/mi-perfil/mi-perfil.page').then(m => m.MiPerfilPage)
  },


];
