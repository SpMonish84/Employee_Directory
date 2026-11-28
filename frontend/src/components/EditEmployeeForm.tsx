import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateEmployee } from '../api/employeeApi';
import type { Employee, UpdateEmployeeData } from '../types/employee';

interface EditEmployeeFormProps {
  employee: Employee;
  onClose: () => void;
}

function EditEmployeeForm({ employee, onClose }: EditEmployeeFormProps) {
  const queryClient = useQueryClient();

  const [name, setName] = useState(employee.name);
  const [email, setEmail] = useState(employee.email);
  const [department, setDepartment] = useState(employee.department);
  const [errorMessage, setErrorMessage] = useState('');

  const editMutation = useMutation({
    mutationFn: (data: UpdateEmployeeData) => updateEmployee(employee.id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      onClose();
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message || 'Failed to update employee. Please try again.';
      setErrorMessage(message);
    },
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage('');

    if (!name.trim() || !email.trim() || !department.trim()) {
      setErrorMessage('All fields are required.');
      return;
    }

    editMutation.mutate({ name: name.trim(), email: email.trim(), department: department.trim() });
  }

  return (
    <div className="modal-overlay">
    <div className="modal-box">
    <h2>Edit Employee</h2>
    <form onSubmit={handleSubmit}>
    <div className="form-group">
    <label htmlFor="edit-name">Name</label>
    <input
    id="edit-name"
    type="text"
    value={name}
        onChange={(e) => setName(e.target.value)}/>
    </div>
    <div className="form-group">
        <label htmlFor="edit-email">Email</label>
        <input
            id="edit-email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}/>
    </div>

    <div className="form-group">
    <label htmlFor="edit-department">Department</label>
    <input
    id="edit-department"
    type="text"
    value={department}
    onChange={(e) => setDepartment(e.target.value)}/>
    </div>
{errorMessage && <p className="error-message">{errorMessage}</p>}
    <div className="modal-actions">
    <button type="submit" disabled={editMutation.isPending}>
    {editMutation.isPending ? 'Saving...' : 'Save Changes'}
    </button>
    <button type="button" onClick={onClose} className="cancel-btn">
      Cancel
            
    </button>
    </div>
    </form>
    </div>
    </div>
);}

export default EditEmployeeForm;
