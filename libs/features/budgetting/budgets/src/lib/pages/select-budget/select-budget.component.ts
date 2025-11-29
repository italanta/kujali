import { Component, inject, Signal, signal, computed, effect } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { Budget, BudgetRecord, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';
import { BudgetTableComponent } from '../../components/budget-table/budget-table.component';
import { toSignal } from '@angular/core/rxjs-interop';
import { flatMap } from 'lodash';

@Component({
  selector: 'app-select-budget-page',
  standalone: true,
  imports: [BudgetTableComponent], // zoneless standalone child
  templateUrl: './select-budget.component.html',
  styleUrls: ['./select-budget.component.scss', '../../components/budget-view-styles.scss'],
  changeDetection: 0, // ChangeDetectionStrategy.OnPush
})
export class SelectBudgetPageComponent {
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);

  // Convert RxJS observables to Signals
  overview: Signal<OrgBudgetsOverview | null> = toSignal(this._orgBudgets$$.get(), { initialValue: null });
  sharedBudgets: Signal<any[]> = toSignal(this._budgets$$.get(), { initialValue: [] });

  // Computed signal: combines overview & sharedBudgets into structured data
  allBudgets = computed(() => {
    const overviewVal = this.overview();
    const sharedVal = this.sharedBudgets();

    if (!overviewVal || !sharedVal) return { overview: [], budgets: [] };

    const flatOverview = flatMap(overviewVal);
    const flatBudgets = flatMap(sharedVal);

    // Compute endYear for each budget
    flatBudgets.forEach(b => (b['endYear'] = b.startYear + b.duration - 1));

    return { overview: flatOverview, budgets: flatBudgets };
  });

  // Filter & search functionality
  search = signal('');
  filteredBudgets = signal<any[]>([]);

  // Compute filtered budgets whenever allBudgets or search changes
  computedVisibleBudgets = computed(() => {
    const query = this.search().toLowerCase();
    return this.allBudgets().budgets.filter((b: any) => b.name.toLowerCase().includes(query));
  });

  constructor() {
    // Update filteredBudgets automatically
    effect(() => {
      this.filteredBudgets.set(this.computedVisibleBudgets());
    }, { allowSignalWrites: true });
  }

  openDialog(parent: Budget | false) {
    const dialog = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent != null ? parent : false,
    });

    // optional: effect or subscribe not required with signals
    dialog.afterClosed().subscribe(() => {});
  }

  canPromote(record: BudgetRecord) {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: BudgetRecord) {
    const toSave = { ...record.budget };
    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;
    toSave.status = 1; // BudgetStatus.InUse

    this._budgets$$.update(toSave).subscribe();
  }
}
