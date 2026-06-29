import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { environment } from '../environments/environment';

export interface Make {
  make_ID: number;
  make_Name: string;
}

export interface VehicleType {
  vehicleTypeId: number;
  vehicleTypeName: string;
}

export interface Model {
  model_ID: number;
  model_Name: string;
}

@Injectable({ providedIn: 'root' })
export class VehicleService {
  private readonly base = `${environment.apiUrl}/vehicles`;

  constructor(private http: HttpClient) {}

  getMakes() {
    return this.http.get<Make[]>(`${this.base}/makes`);
  }

  getTypes(makeId: number) {
    return this.http.get<VehicleType[]>(`${this.base}/makes/${makeId}/types`);
  }

  getModels(makeId: number, year: number) {
    return this.http.get<Model[]>(`${this.base}/makes/${makeId}/models/${year}`);
  }
}
