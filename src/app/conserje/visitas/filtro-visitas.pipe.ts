import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'filtroVisitas',
  standalone: true   // ✅ Importante para usarlo en componentes standalone
})
export class FiltroVisitasPipe implements PipeTransform {
  transform(visitas: any[], filtro: string): any[] {
    if (!visitas) return [];
    if (!filtro) return visitas;

    const term = filtro.toLowerCase();
    return visitas.filter(v =>
      v.nombre.toLowerCase().includes(term) ||
      v.dni.toLowerCase().includes(term) ||
      v.departamento.toLowerCase().includes(term) ||
      v.motivo.toLowerCase().includes(term)
    );
  }
}
