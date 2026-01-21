import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MisMantenimientosPage } from './mis-mantenimientos.page';

describe('MisMantenimientosPage', () => {
  let component: MisMantenimientosPage;
  let fixture: ComponentFixture<MisMantenimientosPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(MisMantenimientosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
