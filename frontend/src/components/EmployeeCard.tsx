import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toggleEmployeeStatus, deleteEmployee } from '../api/employeeApi';
import type { Employee } from '../types/employee';
import EditEmployeeForm from './EditEmployeeForm';

interface EmployeeCardProps {
  employee: Employee;
}

function EmployeeCard({ employee }: EmployeeCardProps) {
  const queryClient = useQueryClient();
  const [showEditForm, setShowEditForm] = useState(false);

  const toggleMutation = useMutation({
    mutationFn: () => toggleEmployeeStatus(employee.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: () => deleteEmployee(employee.id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
    },
  });

  function handleDelete() {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${employee.name}?`
    );
    if (confirmed) {
      deleteMutation.mutate();
    }
  }

  const createdDate = new Date(employee.createdAt).toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  return (
    <>
      <div className={`employee-card ${employee.active ? 'active' : 'inactive'}`}>
      <div className="employee-info">
      <h3>{employee.name}</h3>
      <p className="email">{employee.email}</p>
      <p className="department">{employee.department}</p>
      <p className="created-at">Joined: {createdDate}</p></div>

      <div className="employee-status">
      <span className={`status-badge ${employee.active ? 'badge-active' : 'badge-inactive'}`}>
            {employee.active ? 'Active' : 'Inactive'}
      </span>
      </div>

      <div className="employee-actions">
      <button
            className="btn-toggle"
            onClick={() => toggleMutation.mutate()}
            disabled={toggleMutation.isPending}
          >
            {toggleMutation.isPending
              ? 'Updating...'
              : employee.active
              ? 'Set Inactive'
              : 'Set Active'}
      </button>

      <button
            className="btn-edit"
            onClick={() => setShowEditForm(true)}>
            Edit
      </button>

      <button
            className="btn-delete"
            onClick={handleDelete}
            disabled={deleteMutation.isPending}>
            {deleteMutation.isPending ? 'Deleting...' : 'Delete'}
    </button>
      </div>
      </div>

      {showEditForm && (
        <EditEmployeeForm
          employee={employee}
          onClose={() => setShowEditForm(false)}
        />)}</>);}
export default EmployeeCard;
