import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Treemap } from './treemap';

describe('Treemap', () => {
  let component: Treemap;
  let fixture: ComponentFixture<Treemap>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Treemap]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Treemap);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
