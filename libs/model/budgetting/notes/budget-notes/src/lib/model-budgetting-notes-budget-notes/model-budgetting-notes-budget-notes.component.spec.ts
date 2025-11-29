import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ModelBudgettingNotesBudgetNotesComponent } from './model-budgetting-notes-budget-notes.component';

describe('ModelBudgettingNotesBudgetNotesComponent', () => {
  let component: ModelBudgettingNotesBudgetNotesComponent;
  let fixture: ComponentFixture<ModelBudgettingNotesBudgetNotesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ModelBudgettingNotesBudgetNotesComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ModelBudgettingNotesBudgetNotesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
