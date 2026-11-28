interface SearchBarProps {
  search: string;
  onSearchChange: (value: string) => void;
  department: string;
  onDepartmentChange: (value: string) => void;
  activeFilter: string;
  onActiveFilterChange: (value: string) => void;
}

function SearchBar({
  search,
  onSearchChange,
  department,
  onDepartmentChange,
  activeFilter,
  onActiveFilterChange,
}: SearchBarProps) {
  return (
    <div className="search-bar">
      <input
        type="text"
        placeholder="Search by name or email..."
        value={search}
        onChange={(e) => onSearchChange(e.target.value)}
      />

      <input
        type="text"
        placeholder="Filter by department..."
        value={department}
        onChange={(e) => onDepartmentChange(e.target.value)}
      />

      <select
        value={activeFilter}
        onChange={(e) => onActiveFilterChange(e.target.value)}
      >
        <option value="">All Employees</option>
        <option value="true">Active Only</option>
        <option value="false">Inactive Only</option>
      </select>
    </div>);}

export default SearchBar;
