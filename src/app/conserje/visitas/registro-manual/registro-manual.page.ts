import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { NavController } from '@ionic/angular';
import { Timestamp } from '@angular/fire/firestore';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { IonicModule, ToastController } from '@ionic/angular';
import { Firestore, collection, addDoc } from '@angular/fire/firestore';

@Component({
  selector: 'app-registro-manual',
  templateUrl: './registro-manual.page.html',
  styleUrls: ['./registro-manual.page.scss'],
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, IonicModule],
})
export class RegistroManualPage {

  registroForm: FormGroup;

  constructor(
    private fb: FormBuilder,
    private firestore: Firestore,
    private toastCtrl: ToastController,
    private navCtrl: NavController
  ) {
    this.registroForm = this.fb.group({
      nombre: ['', Validators.required],
      dni: ['', [Validators.required, Validators.pattern(/^\d{8}$/)]],
      departamento: ['', Validators.required],
      tieneVehiculo: [false],
      vehiculo: [''],
      motivo: ['', Validators.required],
      nombreVisitante: [''],
      fecha: [new Date().toISOString().split('T')[0], Validators.required],
      hora: [new Date().toTimeString().slice(0, 5), Validators.required]
    });

    this.configurarValoresDinamicos();
  }

  configurarValoresDinamicos() {
    // Campo "Nombre del visitante" dinámico según motivo
    this.registroForm.get('motivo')?.valueChanges.subscribe(value => {
      const nombreVisitante = this.registroForm.get('nombreVisitante');
      if (value === 'Visita') {
        nombreVisitante?.setValidators([Validators.required]);
      } else {
        nombreVisitante?.clearValidators();
        nombreVisitante?.setValue('');
      }
      nombreVisitante?.updateValueAndValidity({ emitEvent: false });
    });

    // Campo "Vehículo / Placa" dinámico según tieneVehiculo
    this.registroForm.get('tieneVehiculo')?.valueChanges.subscribe(value => {
      const vehiculo = this.registroForm.get('vehiculo');
      if (value) {
        vehiculo?.setValidators([Validators.required, Validators.pattern(/^[A-Z]{3}-?\d{3}$/i)]);
      } else {
        vehiculo?.clearValidators();
        vehiculo?.setValue('');
      }
      vehiculo?.updateValueAndValidity({ emitEvent: false });
    });
  }

  async registrarEntrada() {
    // Antes de validar, actualizar validaciones dinámicas
    const nombreVisitante = this.registroForm.get('nombreVisitante');
    const vehiculo = this.registroForm.get('vehiculo');

    if (this.registroForm.get('motivo')?.value !== 'Visita') {
      nombreVisitante?.clearValidators();
      nombreVisitante?.setValue('');
      nombreVisitante?.updateValueAndValidity({ emitEvent: false });
    }

    if (!this.registroForm.get('tieneVehiculo')?.value) {
      vehiculo?.clearValidators();
      vehiculo?.setValue('');
      vehiculo?.updateValueAndValidity({ emitEvent: false });
    }

    if (this.registroForm.invalid) {
      this.mostrarToast('Por favor complete todos los campos correctamente.', 'danger');
      return;
    }

    const data = { ...this.registroForm.value };
    data.timestamp = new Date().toISOString();

    // Elimina campos innecesarios
    if (!data.tieneVehiculo) delete data.vehiculo;
    if (data.motivo !== 'Visita') delete data.nombreVisitante;

    try {
      const ref = collection(this.firestore, 'entradas');
      await addDoc(ref, data);
      this.mostrarToast('Entrada registrada correctamente ✅', 'success');
      this.limpiarFormulario();
    } catch (error) {
      console.error('Error al registrar:', error);
      this.mostrarToast('Ocurrió un error al registrar ❌', 'danger');
    }
  }

  limpiarFormulario() {
    this.registroForm.reset({
      fecha: new Date().toISOString().split('T')[0],
      hora: new Date().toTimeString().slice(0, 5),
      tieneVehiculo: false
    });
  }

  async mostrarToast(mensaje: string, color: string) {
    const toast = await this.toastCtrl.create({
      message: mensaje,
      duration: 2500,
      color,
      position: 'bottom'
    });
    await toast.present();
  }
  volver() {
    this.navCtrl.back();
  }
}
