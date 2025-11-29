import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';

import { FlexLayoutModule } from '@iote/bricks-angular';
import { MultiLangModule } from '@ngfi/multi-lang';

import { BudgetsStateModule } from '@app/state/finance/budgetting/budgets';

import { BudgetRouter } from './budget-router';

/**
 * Financial-Planning module. Contains financial planning creation and forecasting.
 * 
 * Note: Removed iTalPageModule, PageHeadersModule, and MaterialBricksModule 
 * as they contain errors (likely declaring standalone components).
 */
@NgModule({
  imports: [
    CommonModule,
    RouterModule,
    FormsModule,
    FlexLayoutModule,
    MultiLangModule,
    BudgetsStateModule,
    BudgetRouter,
  ],
})
export class FinancialPlanningModule {}