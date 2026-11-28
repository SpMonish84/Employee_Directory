import { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import EmployeeList from './components/EmployeeList';
import AddEmployeeForm from './components/AddEmployeeForm';
import SearchBar from './components/SearchBar';
import './App.css';

const queryClient = new QueryClient();

function App() {
  const [search, setSearch] = useState('');
  const [department, setDepartment] = useState('');
  const [activeFilter, setActiveFilter] = useState('');

  return (
    <QueryClientProvider client={queryClient}>
      <div className="app-container">
        <header className="app-header">
          <h1>Employee Directory</h1>
        </header>

        <main className="app-main">
          <AddEmployeeForm />

          <SearchBar
            search={search}
            onSearchChange={setSearch}
            department={department}
            onDepartmentChange={setDepartment}
            activeFilter={activeFilter}
            onActiveFilterChange={setActiveFilter}
          />

          <EmployeeList
            search={search}
            department={department}
            activeFilter={activeFilter}
          />
        </main>
      </div>
    </QueryClientProvider>
  );
}

export default App;
