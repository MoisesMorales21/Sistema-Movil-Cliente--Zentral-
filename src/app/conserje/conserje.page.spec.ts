import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConserjePage } from './conserje.page';

describe('ConserjePage', () => {
  let component: ConserjePage;
  let fixture: ComponentFixture<ConserjePage>;

  beforeEach(() => {
    fixture = TestBed.createComponent(ConserjePage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
