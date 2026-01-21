import { ComponentFixture, TestBed } from '@angular/core/testing';
import { InquilinoPage } from './inquilino.page';

describe('InquilinoPage', () => {
  let component: InquilinoPage;
  let fixture: ComponentFixture<InquilinoPage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(InquilinoPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
