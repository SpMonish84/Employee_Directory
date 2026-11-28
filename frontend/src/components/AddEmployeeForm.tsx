import { useState } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEmployee } from '../api/employeeApi';
import type { CreateEmployeeData } from '../types/employee';

function AddEmployeeForm() {
  const queryClient = useQueryClient();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [department, setDepartment] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  const addMutation = useMutation({
    mutationFn: (data: CreateEmployeeData) => createEmployee(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['employees'] });
      setName('');
      setEmail('');
      setDepartment('');
      setErrorMessage('');
      setSuccessMessage('Employee added successfully!');
      setTimeout(() => setSuccessMessage(''), 3000);
    },
    onError: (error: any) => {
      const message =
        error.response?.data?.message || 'Failed to add employee. Please try again.';
      setErrorMessage(message);
      setSuccessMessage('');
    },
  });

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    if (!name.trim() || !email.trim() || !department.trim()) {
      setErrorMessage('All fields are required.');
      return;
    }

    addMutation.mutate({ name: name.trim(), email: email.trim(), department: department.trim() });
  }

  return (
    <div className="add-employee-form">
    <h2>Add New Employee</h2>

    <form onSubmit={handleSubmit}>
    <div className="form-group">
    <label htmlFor="name">Name</label>
    <input
      id="name"
      type="text"
      placeholder="Enter name"
      value={name}
      onChange={(e) => setName(e.target.value)}/>
    </div>

    <div className="form-group">
    <label htmlFor="email">Email</label>
    <input
        id="email"
        type="email"
        placeholder="Enter email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}/>
    </div>
    <div className="form-group">
    <label htmlFor="department">Department</label>
    <input
            id="department"
            type="text"
            placeholder="Enter department"
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          />
    </div>

    {errorMessage && <p className="error-message">{errorMessage}</p>}
    {successMessage && <p className="success-message">{successMessage}</p>}

    <button type="submit" disabled={addMutation.isPending}>
    {addMutation.isPending ? 'Adding...' : 'Add Employee'}
    </button>
    </form>
    </div>
);}

export default AddEmployeeForm;
