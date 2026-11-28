import api from './axiosInstance';
import type { Employee, CreateEmployeeData, UpdateEmployeeData } from '../types/employee';

export async function fetchAllEmployees(
  search?: string,
  department?: string,
  active?: string
): Promise<Employee[]> {
  const params: Record<string, string> = {};

  if (search) {
    params.search = search;
  }

  if (department) {
    params.department = department;
  }

  if (active === 'true' || active === 'false') {
    params.active = active;
  }

  const response = await api.get<Employee[]>('/employees', { params });
  return response.data;
}

export async function fetchEmployeeById(id: number): Promise<Employee> {
  const response = await api.get<Employee>(`/employees/${id}`);
  return response.data;
}

export async function createEmployee(data: CreateEmployeeData): Promise<Employee> {
  const response = await api.post<Employee>('/employees', data);
  return response.data;
}

export async function updateEmployee(id: number, data: UpdateEmployeeData): Promise<Employee> {
  const response = await api.put<Employee>(`/employees/${id}`, data);
  return response.data;
}

export async function toggleEmployeeStatus(id: number): Promise<Employee> {
  const response = await api.patch<Employee>(`/employees/${id}`);
  return response.data;
}
export async function deleteEmployee(id: number): Promise<void> {
  await api.delete(`/employees/${id}`);
}
