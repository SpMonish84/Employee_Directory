import { useQuery } from '@tanstack/react-query';
import { fetchAllEmployees } from '../api/employeeApi';
import type { Employee } from '../types/employee';
import EmployeeCard from './EmployeeCard';

interface EmployeeListProps {
  search: string;
  department: string;
  activeFilter: string;
}

function EmployeeList({ search, department, activeFilter }: EmployeeListProps) {
  const { data, isLoading, isError, error } = useQuery<Employee[]>({
    queryKey: ['employees', search, department, activeFilter],
    queryFn: () => fetchAllEmployees(search, department, activeFilter),
  });

  if (isLoading) {
    return <p className="loading-text">Loading employees...</p>;
  }

  if (isError) {
    const errorMessage = (error as any)?.message || 'Something went wrong.';
    return <p className="error-message">Error: {errorMessage}</p>;
  }

  if (!data || data.length === 0) {
    return <p className="empty-text">No employees found.</p>;
  }

  return (
    <div className="employee-list">
      <p className="employee-count">Showing {data.length} employee(s)</p>
      {data.map((employee) => (
        <EmployeeCard key={employee.id} employee={employee} />
      ))}
    </div>
  );
}

export default EmployeeList;
