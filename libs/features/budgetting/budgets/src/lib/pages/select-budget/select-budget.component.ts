import { Component, inject, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatDialog } from '@angular/material/dialog';
import { cloneDeep as ___cloneDeep, flatMap as __flatMap } from 'lodash';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';

import { Logger } from '@iote/bricks-angular';
import { MultiLangModule } from '@ngfi/multi-lang';  // ✅ Add this
import { Budget, BudgetRecord, BudgetStatus, OrgBudgetsOverview } from '@app/model/finance/planning/budgets';
import { BudgetsStore, OrgBudgetsStore } from '@app/state/finance/budgetting/budgets';
import { CreateBudgetModalComponent } from '../../components/create-budget-modal/create-budget-modal.component';
import { PageComponent } from '@app/elements/layout/page';
import { ToolbarComponent } from '@app/elements/layout/page-headers';
import { SearchHeaderCardComponent } from '@app/elements/layout/page-headers';
import { BudgetTableComponent } from '../../components/budget-table/budget-table.component';

@Component({
  selector: 'app-select-budget',
  templateUrl: './select-budget.component.html',
  styleUrls: [
    './select-budget.component.scss',
    '../../components/budget-view-styles.scss'
  ],
  imports: [
    CommonModule,
    MultiLangModule,  // ✅ Add this for transloco pipe
    PageComponent,
    ToolbarComponent,
    SearchHeaderCardComponent,
    BudgetTableComponent,
  ],
  standalone: true
})
export class SelectBudgetComponent implements OnInit, OnDestroy {
  // ... rest of the code stays the same
  private _orgBudgets$$ = inject(OrgBudgetsStore);
  private _budgets$$ = inject(BudgetsStore);
  private _dialog = inject(MatDialog);
  private _logger = inject(Logger);
  private _destroy$ = new Subject<void>();

  overview: OrgBudgetsOverview | null = null;
  sharedBudgets: any[] = [];
  showFilter = false;
  allBudgets: { overview: BudgetRecord[], budgets: any[] } = { overview: [], budgets: [] };

  ngOnInit(): void {
    this._orgBudgets$$.get()
      .pipe(takeUntil(this._destroy$))
      .subscribe((v: OrgBudgetsOverview) => {
        this.overview = v || null;
        this.updateAllBudgets();
      });

    this._budgets$$.get()
      .pipe(takeUntil(this._destroy$))
      .subscribe((v: any[]) => {
        this.sharedBudgets = v || [];
        this.updateAllBudgets();
      });
  }

  ngOnDestroy(): void {
    this._destroy$.next();
    this._destroy$.complete();
  }

  private updateAllBudgets(): void {
    if (!this.overview) {
      this.allBudgets = { overview: [], budgets: [] };
      return;
    }

    const flattenedOverview = __flatMap(this.overview) as any;
    const flattenedShared = __flatMap(this.sharedBudgets) as any;

    const overviewList = flattenedOverview?.overview ?? [];
    const budgetsRaw = flattenedOverview?.budgets ?? [];

    const trBudgets = budgetsRaw.map((budget: any) => ({
      ...budget,
      endYear: (budget.startYear ?? 0) + (budget.duration ?? 0) - 1
    }));

    const mergedBudgets = [
      ...trBudgets, 
      ...(Array.isArray(flattenedShared) ? flattenedShared : [])
    ];

    this.allBudgets = { overview: overviewList, budgets: mergedBudgets };
  }

  toggleFilter(event: Event): void {
    this.showFilter = !this.showFilter;
  }

  applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
  }

  fieldsFilter(value: (item: any) => boolean): void {
  }

  openDialog(parent: Budget | false): void {
    const dialogRef = this._dialog.open(CreateBudgetModalComponent, {
      height: 'fit-content',
      width: '600px',
      data: parent ?? false
    });

    dialogRef.afterClosed()
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
      });
  }

  canPromote(record: BudgetRecord): boolean {
    return (record.budget as any).canBeActivated;
  }

  setActive(record: BudgetRecord): void {
    const toSave = ___cloneDeep(record.budget);

    delete (toSave as any).canBeActivated;
    delete (toSave as any).access;

    toSave.status = BudgetStatus.InUse;

    (record as any).updating = true;

    this._budgets$$.update(toSave)
      .pipe(takeUntil(this._destroy$))
      .subscribe(() => {
        (record as any).updating = false;
        this._logger.log(() => `Updated Budget with id ${toSave.id}. Set as active.`);
      });
  }
}