import { Component, HostListener, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { VehicleService, Make, VehicleType, Model } from './vehicle.service';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  makes: Make[] = [];
  types: VehicleType[] = [];
  models: Model[] = [];
  selectedMakeId = 0;
  makeQuery = '';
  showMakeList = false;
  year = new Date().getFullYear();
  loading = false;
  searched = false;
  error = '';

  constructor(private vehicleService: VehicleService) {}

  ngOnInit() {
    this.vehicleService.getMakes().subscribe({
      next: data => this.makes = data.sort((a, b) => (a.make_Name ?? '').localeCompare(b.make_Name ?? '')),
      error: () => this.error = 'Failed to load makes'
    });
  }

  get selectedMakeName(): string {
    return this.makes.find(m => m.make_ID === this.selectedMakeId)?.make_Name ?? '';
  }

  get filteredMakes(): Make[] {
    const q = this.makeQuery.trim().toLowerCase();
    if (!q) return [];
    return this.makes
      .filter(m => (m.make_Name ?? '').toLowerCase().includes(q))
      .slice(0, 50);
  }

  onMakeFocus() {
    this.showMakeList = true;
  }

  onMakeInput() {
    this.selectedMakeId = 0;
    this.showMakeList = true;
  }

  toggleMakeList(event: MouseEvent) {
    event.preventDefault();
    this.showMakeList = !this.showMakeList;
  }

  pickMake(make: Make) {
    this.selectedMakeId = make.make_ID;
    this.makeQuery = make.make_Name ?? '';
    this.showMakeList = false;
  }

  onMakeBlur() {
    window.setTimeout(() => {
      this.showMakeList = false;
      if (this.selectedMakeId) {
        this.makeQuery = this.selectedMakeName;
        return;
      }

      const match = this.makes.find(
        m => (m.make_Name ?? '').toLowerCase() === this.makeQuery.trim().toLowerCase()
      );
      if (match) {
        this.pickMake(match);
      } else {
        this.makeQuery = '';
      }
    }, 150);
  }

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const target = event.target as HTMLElement;
    if (!target.closest('.combobox')) {
      this.showMakeList = false;
    }
  }

  search() {
    if (!this.selectedMakeId || !this.year) return;

    this.loading = true;
    this.searched = true;
    this.error = '';
    this.types = [];
    this.models = [];

    this.vehicleService.getTypes(this.selectedMakeId).subscribe({
      next: data => this.types = data,
      error: () => this.error = 'Failed to load types'
    });

    this.vehicleService.getModels(this.selectedMakeId, this.year).subscribe({
      next: data => {
        this.models = data.sort((a, b) => (a.model_Name ?? '').localeCompare(b.model_Name ?? ''));
        this.loading = false;
      },
      error: () => {
        this.error = 'Failed to load models';
        this.loading = false;
      }
    });
  }
}
