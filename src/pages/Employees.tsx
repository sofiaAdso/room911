import { useState } from 'react';

// Interfaz limpia
interface Employee {
  employee_id: number;
  identification: string;
  first_name: string;
  last_name: string;
  department_name: string;
  access_status: 'Authorized' | 'Denied';
}

const Employees = ({ alSalir }: { alSalir: () => void }) => {
  const colorAguaMarina = "#7FFFD4";

  // Estado inicial con los datos de tu base de datos/imagen
  const [employees, setEmployees] = useState<Employee[]>([
    { employee_id: 1, identification: '1023456789', first_name: 'Juan', last_name: 'Perez', department_name: 'Producción', access_status: 'Authorized' },
    { employee_id: 2, identification: '1034567890', first_name: 'Maria', last_name: 'Gomez', department_name: 'Ventas', access_status: 'Denied' },
    { employee_id: 3, identification: '1045678901', first_name: 'Carlos', last_name: 'Lopez', department_name: 'IT', access_status: 'Authorized' },
    { employee_id: 4, identification: '1022888109', first_name: 'Andres', last_name: 'Cortes', department_name: 'RRHH', access_status: 'Authorized' },
    { employee_id: 5, identification: '1029984629', first_name: 'sofia', last_name: 'gonzalez', department_name: 'Administración', access_status: 'Denied' }
  ]);

  const [searchTerm, setSearchTerm] = useState('');

  // Lógica para cambiar estado visualmente
  const toggleStatus = (id: number) => {
    setEmployees(employees.map(emp => 
      emp.employee_id === id 
        ? { ...emp, access_status: emp.access_status === 'Authorized' ? 'Denied' : 'Authorized' } 
        : emp
    ));
  };

  // Lógica de búsqueda
  const filteredEmployees = employees.filter(emp => 
    emp.identification.includes(searchTerm) || 
    emp.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    emp.department_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="container-fluid min-vh-100 p-4" style={{ backgroundColor: '#000', color: '#fff' }}>
      {/* Cabecera Estilo ROOM_911 */}
      <nav className="d-flex justify-content-between align-items-center mb-4 border-bottom pb-3" style={{ borderColor: colorAguaMarina }}>
        <h2 className="fw-bold" style={{ color: colorAguaMarina }}>PANEL ADMINISTRATIVO ROOM_911</h2>
        <button className="btn btn-outline-danger btn-sm" onClick={alSalir}>CERRAR SESIÓN</button>
      </nav>

      {/* Buscador */}
      <div className="row mb-4">
        <div className="col-md-6">
          <label className="small mb-2" style={{ color: colorAguaMarina }}>BUSCAR PERSONAL</label>
          <input 
            type="text" 
            className="form-control bg-dark text-white border-secondary" 
            placeholder="ID, Nombre, Apellido o Departamento..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {/* Solo la Tabla Oscura de Gestión */}
      <div className="table-responsive rounded border border-secondary">
        <table className="table table-dark table-hover mb-0">
          <thead>
            <tr style={{ color: colorAguaMarina }}>
              <th>IDENTIFICACIÓN</th>
              <th>NOMBRE COMPLETO</th>
              <th>DEPARTAMENTO</th>
              <th className="text-center">ESTADO ACCESO</th>
              <th className="text-center">ACCIONES</th>
            </tr>
          </thead>
          <tbody>
            {filteredEmployees.map((emp) => (
              <tr key={emp.employee_id} className="align-middle">
                <td>{emp.identification}</td>
                <td>{emp.first_name} {emp.last_name}</td>
                <td>{emp.department_name}</td>
                <td className="text-center">
                  <span className={`badge ${emp.access_status === 'Authorized' ? 'bg-success' : 'bg-danger'}`}>
                    {emp.access_status === 'Authorized' ? 'AUTORIZADO' : 'DENEGADO'}
                  </span>
                </td>
                <td className="text-center">
                  <button 
                    className="btn btn-sm btn-outline-info" 
                    onClick={() => toggleStatus(emp.employee_id)}
                  >
                    Cambiar Permiso
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {filteredEmployees.length === 0 && (
        <p className="text-center mt-4 text-secondary">No se encontraron empleados con ese criterio.</p>
      )}
    </div>
  );
};

export default Employees;