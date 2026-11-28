export interface Employee {
  id: number;
  name: string;
  email: string;
  department: string;
  active: boolean;
  createdAt: string;
}

export interface CreateEmployeeData {
  name: string;
  email: string;
  department: string;
}

export interface UpdateEmployeeData {
  name: string;
  email: string;
  department: string;
}
