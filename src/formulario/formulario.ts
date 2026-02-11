import { Component } from '@angular/core';
import { CommonModule } from '@angular/common'; 
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators, AbstractControl } from '@angular/forms';
import ciudadesData from '../../ciudades.json'; 

@Component({
  selector: 'app-formulario',
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './formulario.html',
  styleUrl: './formulario.css',
})
export class Formulario {
  formulario: FormGroup;
  ciudades = ciudadesData; 
  listaViajes: any[] = [];
  mostrarModal: boolean = false;
  datosEnviados: any = null;

  constructor(private fb: FormBuilder) {
    this.formulario = this.fb.group({
      nombre: ['', [Validators.required, Validators.minLength(2), Validators.pattern(/^[a-zA-Z\s]+$/), Validators.maxLength(100)]],
      dni: ['', [Validators.required, Validators.pattern(/^(\d{8}|[XYZxyz]\d{7})[A-Za-z]$/)]],
      horaInicio: ['', Validators.required],
      horaFin: ['', Validators.required],
      fecha: ['', [Validators.required, Validators.pattern(/^\d{2}\/\d{2}\/\d{4}$/), this.fechaAnteriorHoy]],
      ciudad: ['', Validators.required]
    }, { validators: this.validarHoras }); 

    const datosGuardados = localStorage.getItem('viajes');
    if (datosGuardados) {
      this.listaViajes = JSON.parse(datosGuardados);
    }
  }

  fechaAnteriorHoy(control: AbstractControl) {
    const fechaStr = control.value;
    if (!fechaStr || !/^\d{2}\/\d{2}\/\d{4}$/.test(fechaStr)) return null;

    const [dia, mes, anio] = fechaStr.split('/').map(Number);
    const fechaInput = new Date(anio, mes - 1, dia);
    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); 

    return fechaInput < hoy ? null : { fechaFutura: true };
  }

  get km(): number {
    const ciudadSeleccionada = this.formulario.get('ciudad')?.value;
    const ciudadEncontrada = this.ciudades.find(c => c.ciudad === ciudadSeleccionada);
    return ciudadEncontrada ? ciudadEncontrada.km : 0;
  }

  get horasTotales(): number {
    const horaInicio = this.formulario.get('horaInicio')?.value;
    const horaFin = this.formulario.get('horaFin')?.value;

    if (!horaInicio || !horaFin) {
      return 0;
    }

    const [inicioHoras, inicioMinutos] = horaInicio.split(':').map(Number);
    const [finHoras, finMinutos] = horaFin.split(':').map(Number);

    const inicioTotalMinutos = inicioHoras * 60 + inicioMinutos;
    const finTotalMinutos = finHoras * 60 + finMinutos;

    const diff = finTotalMinutos - inicioTotalMinutos;

    return diff > 0 ? Number((diff / 60).toFixed(2)) : 0;
  }


  validarHoras(control: AbstractControl) {
    const horaInicio = control.get('horaInicio')?.value;
    const horaFin = control.get('horaFin')?.value;

    if (horaInicio && horaFin) {
      const [inicioHoras, inicioMinutos] = horaInicio.split(':').map(Number);
      const [finHoras, finMinutos] = horaFin.split(':').map(Number);

      const inicioTotalMinutos = inicioHoras * 60 + inicioMinutos;
      const finTotalMinutos = finHoras * 60 + finMinutos;

      if (finTotalMinutos <= inicioTotalMinutos) {
        return { fechasInvalidas: true };
      }
    }
    return null;
  }

  onSubmit(): void {
    if (this.formulario.valid) {
      this.datosEnviados = {
        nombre: this.formulario.get('nombre')?.value,
        dni: this.formulario.get('dni')?.value,
        horaInicio: this.formulario.get('horaInicio')?.value,
        horaFin: this.formulario.get('horaFin')?.value,
        horasTotales: this.horasTotales,
        totalKm: this.totalKm,
        totalImporte: this.totalImporte,
        viajes: this.listaViajes
      };
      this.mostrarModal = true;
    } else {
      console.log('Formulario no válido');
    }
  }

  cerrarModal(): void {
    this.mostrarModal = false;
  }
  
  agregarLinea(): void {
    if (this.formulario.get('fecha')?.valid && this.formulario.get('ciudad')?.valid) {
        const nuevoViaje = {
            fecha: this.formulario.get('fecha')?.value,
            ciudad: this.formulario.get('ciudad')?.value,
            km: this.km
        };
        this.listaViajes.push(nuevoViaje);
        localStorage.setItem('viajes', JSON.stringify(this.listaViajes));
    }
  }

  borrarLinea(index: number): void {
    this.listaViajes.splice(index, 1);
    localStorage.setItem('viajes', JSON.stringify(this.listaViajes));
  }

  get totalKm(): number {
    return this.listaViajes.reduce((total, viaje) => total + viaje.km, 0);
  }

  get totalImporte(): number {
    return this.totalKm * 0.23;
  }

  hasError(controlName: string, errorName: string): boolean {
    const control = this.formulario.get(controlName);
    return control ? control.hasError(errorName) && control.touched : false;
  }
}
