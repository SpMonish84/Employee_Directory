const db = require("../db");

// Convert stored VARCHAR active value from "1"- true,"0"- false
function parseActiveStatus(value) {
  if (typeof value === "boolean") {
    return value;
  }

  const normalized = String(value || " ")
    .trim()
    .toLowerCase();

  return (
    normalized === "true" || normalized === "1" || normalized === "active"
  );
}

// Format a database row to match the API response shape
function formatEmployee(row) {
  let createdAt = '';

  if (typeof row.created_at === 'number' && row.created_at > 0) {
    createdAt = new Date(row.created_at * 1000).toISOString();
  } else if (row.created_at) {
    const parsedDate = new Date(String(row.created_at));
    createdAt = Number.isNaN(parsedDate.getTime())
      ? String(row.created_at)
      : parsedDate.toISOString();
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    department: row.department,
    active: parseActiveStatus(row.active),
    createdAt,
  };
}

// Check if an email has a valid basic format
function isValidEmail(email) {
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailPattern.test(email);
}

// Parse and validate numeric route :id
function parseEmployeeId(rawId) {
  const parsedId = Number(rawId);

  if (!Number.isInteger(parsedId) || parsedId <= 0) {
    return null;
  }

  return parsedId;
}

// Validate name, email, and department from request body
function validateEmployeeInput(body) {
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const email =
    typeof body.email === 'string' ? body.email.trim().toLowerCase() : '';
  const department =
    typeof body.department === 'string' ? body.department.trim() : '';

  if (!name) {
    return {
      isValid: false,
      message: 'Name is required.',
      name,
      email,
      department,
    };
  }

  if (!email) {
    return {
      isValid: false,
      message: 'Email is required.',
      name,
      email,
      department,
    };
  }

  if (!isValidEmail(email)) {
    return {
      isValid: false,
      message: 'Please provide a valid email address.',
      name,
      email,
      department,
    };
  }

  if (!department) {
    return {
      isValid: false,
      message: 'Department is required.',
      name,
      email,
      department,
    };
  }

  return {
    isValid: true,
    name,
    email,
    department,
  };
}

// GET /employees - Return all employees (newest first by timestamp)
// Supports optional query params:
//   ?search=   -> filter by name OR email (partial, case-insensitive)
//   ?department= -> filter by exact department name (case-insensitive)
//   ?active=true|false -> filter by active status
async function getAllEmployees(req, res, next) {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const department = typeof req.query.department === 'string' ? req.query.department.trim() : '';
    const activeParam = req.query.active;

    let query = 'SELECT id, name, email, department, active, created_at FROM employee WHERE 1=1';
    const params = [];

    if (search) {
      query += ' AND (name LIKE ? OR email LIKE ?)';
      params.push('%' + search + '%');
      params.push('%' + search + '%');
    }

    if (department) {
      query += ' AND LOWER(department) = LOWER(?)';
      params.push(department);
    }

    if (activeParam === 'true') {
      query += ' AND active = 1';
    } else if (activeParam === 'false') {
      query += ' AND active = 0';
    }

    query += ' ORDER BY created_at DESC, id DESC';

    const [rows] = await db.query(query, params);

    const employees = rows.map(formatEmployee);
    res.status(200).json(employees);
  } catch (error) {
    next(error);
  }
}

// GET /employees/:id - Return a single employee by ID
async function getEmployeeById(req, res, next) {
  try {
    const employeeId = parseEmployeeId(req.params.id);

    if (!employeeId) {
      res.status(400).json({ message: 'Invalid employee ID.' });
      return;
    }

    const [rows] = await db.query(
      'SELECT id, name, email, department, active, created_at FROM employee WHERE id = ?',
      [employeeId]
    );

    if (rows.length === 0) {
      res.status(404).json({ message: 'Employee not found.' });
      return;
    }

    res.status(200).json(formatEmployee(rows[0]));
  } catch (error) {
    next(error);
  }
}

// POST /employees - Add a new employee
async function createEmployee(req, res, next) {
  try {
    const validation = validateEmployeeInput(req.body || {});

    if (!validation.isValid) {
      res.status(400).json({ message: validation.message });
      return;
    }

    const [existingRows] = await db.query(
      'SELECT id FROM employee WHERE email = ?',
      [validation.email]
    );

    if (existingRows.length > 0) {
      res
        .status(409)
        .json({ message: 'An employee with this email already exists.' });
      return;
    }

    // Find the lowest unused ID so a new employee fills any deleted slot
    const [idRows] = await db.query('SELECT id FROM employee ORDER BY id ASC');
    let nextId = 1;

    for (const row of idRows) {
      if (row.id === nextId) {
        nextId += 1;
      } else if (row.id > nextId) {
        break;
      }
    }

    await db.query(
      'INSERT INTO employee (id, name, email, department, active) VALUES (?, ?, ?, ?, ?)',
      [nextId, validation.name, validation.email, validation.department, 1]
    );

    const [createdRows] = await db.query(
      'SELECT id, name, email, department, active, created_at FROM employee WHERE id = ?',
      [nextId]
    );

    if (createdRows.length === 0) {
      res.status(500).json({ message: 'Failed to retrieve created employee.' });
      return;
    }

    res.status(201).json(formatEmployee(createdRows[0]));
  } catch (error) {
    next(error);
  }
}

// PATCH /employees/:id - Toggle active status
async function toggleEmployeeStatus(req, res, next) {
  try {
    const employeeId = parseEmployeeId(req.params.id);

    if (!employeeId) {
      res.status(400).json({ message: 'Invalid employee ID.' });
      return;
    }

    const [existingRows] = await db.query(
      'SELECT id, active FROM employee WHERE id = ?',
      [employeeId]
    );

    if (existingRows.length === 0) {
      res.status(404).json({ message: 'Employee not found.' });
      return;
    }

    const currentlyActive = parseActiveStatus(existingRows[0].active);
    const nextActiveStatus = currentlyActive ? 0 : 1;

    await db.query('UPDATE employee SET active = ? WHERE id = ?', [
      nextActiveStatus,
      employeeId,
    ]);

    const [updatedRows] = await db.query(
      'SELECT id, name, email, department, active, created_at FROM employee WHERE id = ?',
      [employeeId]
    );

    res.status(200).json(formatEmployee(updatedRows[0]));
  } catch (error) {
    next(error);
  }
}

// PUT /employees/:id - Edit employee details (bonus)
async function updateEmployee(req, res, next) {
  try {
    const employeeId = parseEmployeeId(req.params.id);

    if (!employeeId) {
      res.status(400).json({ message: 'Invalid employee ID.' });
      return;
    }

    const [existingRows] = await db.query(
      'SELECT id FROM employee WHERE id = ?',
      [employeeId]
    );

    if (existingRows.length === 0) {
      res.status(404).json({ message: 'Employee not found.' });
      return;
    }

    const validation = validateEmployeeInput(req.body || {});

    if (!validation.isValid) {
      res.status(400).json({ message: validation.message });
      return;
    }

    const [duplicateRows] = await db.query(
      'SELECT id FROM employee WHERE email = ? AND id != ?',
      [validation.email, employeeId]
    );

    if (duplicateRows.length > 0) {
      res
        .status(409)
        .json({ message: 'Another employee with this email already exists.' });
      return;
    }

    await db.query(
      'UPDATE employee SET name = ?, email = ?, department = ? WHERE id = ?',
      [validation.name, validation.email, validation.department, employeeId]
    );

    const [updatedRows] = await db.query(
      'SELECT id, name, email, department, active, created_at FROM employee WHERE id = ?',
      [employeeId]
    );

    res.status(200).json(formatEmployee(updatedRows[0]));
  } catch (error) {
    next(error);
  }
}

// DELETE /employees/:id - Delete employee and return HTTP 204
async function deleteEmployee(req, res, next) {
  try {
    const employeeId = parseEmployeeId(req.params.id);

    if (!employeeId) {
      res.status(400).json({ message: 'Invalid employee ID.' });
      return;
    }

    const [result] = await db.query('DELETE FROM employee WHERE id = ?', [
      employeeId,
    ]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Employee not found.' });
      return;
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getAllEmployees,
  getEmployeeById,
  createEmployee,
  toggleEmployeeStatus,
  updateEmployee,
  deleteEmployee,
};
