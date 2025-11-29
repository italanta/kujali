import { Component, Input, Signal, ViewChild, AfterViewInit, OnInit, OnChanges } from '@angular/core';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { Router } from '@angular/router';

import { BudgetRecord } from '@app/model/finance/planning/budgets';

@Component({
  selector: 'app-budget-table',
  templateUrl: './budget-table.component.html',
  styleUrls: ['./budget-table.component.scss'],
  // Uncomment below for zoneless if supported
  // changeDetection: 'signal',
  // standalone: true,
})
export class BudgetTableComponent implements AfterViewInit, OnInit, OnChanges {
  @Input() budgets!: Signal<{ overview: BudgetRecord[]; budgets: BudgetRecord[] }>;

  dataSource = new MatTableDataSource<BudgetRecord>();
  displayedColumns: string[] = ['name', 'status', 'startYear', 'duration', 'actions'];

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild('sort', { static: true }) sort: MatSort;

  overviewBudgets: BudgetRecord[] = [];

  constructor(private _router$$: Router) {}

  ngOnInit(): void {
    if (this.budgets) {
      const value = this.budgets();
      this.overviewBudgets = value.overview;
      this.dataSource.data = value.budgets;
    }
  }

  ngOnChanges(): void {
    if (this.budgets) {
      const value = this.budgets();
      this.overviewBudgets = value.overview;
      this.dataSource.data = value.budgets;
    }
  }

  ngAfterViewInit(): void {
    if (this.paginator) {
      this.dataSource.paginator = this.paginator;
    }
    if (this.sort) {
      this.dataSource.sort = this.sort;
    }
  }

  filterAccountRecords(event: Event) {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  access(requested: 'view' | 'clone' | 'edit'): boolean {
    switch (requested) {
      case 'view':
      case 'clone':
        return true;
      case 'edit':
        return true;
    }
    return false;
  }
}