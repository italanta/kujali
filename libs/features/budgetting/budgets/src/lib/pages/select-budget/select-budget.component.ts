import { Component, computed, effect, inject, signal } from '@angular/core';
import { BudgetRecord, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { MatDialog } from '@angular/material/dialog';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';
import { cloneDeep } from 'lodash';

@Component({
  selector: 'app-select-budget',
  standalone: true,
  imports: [CreateBudgetModalComponent], // Standalone imports if needed
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss'],
})
export class SelectBudgetPageComponent {

  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);

  showFilter = signal(false);

  overview = signal<OrgBudgetsOverview | null>(null);
  sharedBudgets = signal<any[]>([]);

  allBudgets = computed(() => {
  
    const ov = this.overview();
    const overviewData = ov
      ? [
          ...(ov.inUse ?? []),
          ...(ov.underConstruction ?? []),
          ...(ov.archived ?? []),
        ]
      : [];
    const budgetsData = this.sharedBudgets();

    // Transform budgets
    const trBudgets = budgetsData.map(b => ({
      ...b,
      endYear: b.startYear + b.duration - 1
    }));

    return [...overviewData, ...trBudgets];
  });

  constructor() {
    // Subscribe to stores as signals
    this._orgBudgets$$.get().subscribe(data => this.overview.set(data));
    this._budgets$$.get().subscribe(data => this.sharedBudgets.set(data));

    // Example effect for debugging
    effect(() => {
      console.log('All budgets updated:', this.allBudgets());
    });
  }

  toggleFilter(value: boolean) {
    this.showFilter.set(value);
  }

  applyFilter(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    console.log('Filter value:', filterValue);
  }

  openDialog(parent: BudgetRecord | false) {
    this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any)?.canBeActivated;
  }

  setActive(record: BudgetRecord) {
    const toSave = cloneDeep(record.budget);
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;
    toSave.status = 1; // ACTIVE
    this._budgets$$.update(toSave).subscribe(() => {
      console.log(`Budget ${toSave.id} activated`);
    });
  }
}
