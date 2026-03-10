import { useState, useEffect, useCallback } from 'react';
import Reportes from './reportes/Reportes';
import Departamentos from './departamentos/Departamentos';
import CargaMasiva from './cargaMasiva/CargaMasiva';
import Administradores from './administradores/Administradores';

interface Empleado {
  employee_id?: number;
  identification: string;
  firstName: string;
  lastName: string;
  department_name: string;
  departmentId: number;
  status: 'Autorizado' | 'Denegado';
}

const departamentos: { [key: number]: string } = {
  1: 'Sistemas',
  2: 'Recursos Humanos',
  3: 'Finanzas',
  4: 'Ventas'
};

// Normaliza diferentes claves posibles para el estado/estado del empleado
const getStatus = (e: unknown): string => {
  if (!e || typeof e !== 'object') return 'Autorizado';
  const obj = e as Record<string, unknown>;
  const value = obj.status ?? obj.estado ?? obj.state;
  
  if (!value) return 'Autorizado'; // Default to Autorizado if not set
  
  const normalized = String(value).toLowerCase().trim();
  if (normalized === 'autorizado' || normalized.includes('autori')) return 'Autorizado';
  if (normalized === 'denegado' || normalized.includes('deneg')) return 'Denegado';
  
  return 'Autorizado'; // Default fallback
};

const Dashboard = ({ alSalir }: { alSalir: () => void }) => {
  const [seccionActiva, setSeccionActiva] = useState<'dash' | 'admins' | 'reportes' | 'departamentos' | 'cargaMasiva' | 'administradores'>('dash');
  const [employees, setEmployees] = useState<Empleado[]>([]);
  const [nuevoEmp, setNuevoEmp] = useState<Empleado>({
    identification: '',
    firstName: '',
    lastName: '',
    department_name: 'Sistemas',
    departmentId: 1,
    status: 'Autorizado'
  });
  const [filterStatus, setFilterStatus] = useState<'Todos' | 'Autorizado' | 'Denegado'>('Todos');
  const [adminsMode, setAdminsMode] = useState<'registrar' | 'editar'>('registrar');

  const fetchData = useCallback(async () => {
    try {
      const response = await fetch('http://localhost:8080/api/employees');
      if (!response.ok) throw new Error("Error en servidor");
      const data = await response.json();
      setEmployees(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Fallo al cargar empleados:", error);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const total = employees.length;
  const autorizados = employees.filter(e => getStatus(e) === 'Autorizado').length;
  const denegados = employees.filter(e => getStatus(e) === 'Denegado').length;
  const registrarEmpleado = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const empleadoConDepartamento = {
        ...nuevoEmp,
        department_name: departamentos[nuevoEmp.departmentId]
      };
      const response = await fetch('http://localhost:8080/api/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(empleadoConDepartamento)
      });
      if (response.ok) {
        await fetchData();
        setNuevoEmp({ identification: '', firstName: '', lastName: '', department_name: 'Sistemas', departmentId: 1, status: 'Autorizado' });
        alert('Empleado registrado exitosamente');
      } else {
        const text = await response.text().catch(() => '');
        let userMsg = text || 'No se pudo registrar al empleado.';
        try {
          const j = JSON.parse(text || '{}');
          userMsg = j.message || j.error || userMsg;
        } catch (e) {
          console.error('parse error parsing registrarEmpleado response:', e);
        }
        alert(userMsg);
      }
    } catch (err) {
      console.error('No se pudo registrar al empleado:', err);
      alert('No se pudo registrar al empleado.');
    }
  };

  const eliminarEmpleado = async (id: number | string) => {
    if (!confirm('¿Está seguro que desea eliminar este empleado?')) return;
    try {
      // Si tenemos la lista en memoria, busca el employee_id real por identification
      let idToUse: number | string = id;
      const found = employees.find(e => String(e.identification) === String(id) || String(e.employee_id) === String(id));
      if (found && found.employee_id !== undefined) {
        idToUse = found.employee_id;
      }

      // Intento principal: DELETE por id (puede ser internal numeric id)
      let response = await fetch(`http://localhost:8080/api/employees/${encodeURIComponent(String(idToUse))}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });

      // Si falla y el id usado fue la identificación, intentamos borrar por query param (fallback)
      if (!response.ok && String(idToUse) === String(id)) {
        console.warn('Primer intento de DELETE falló, intentando eliminación por query param...');
        response = await fetch(`http://localhost:8080/api/employees?identification=${encodeURIComponent(String(id))}`, {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' }
        });
      }

      // Si sigue fallando, intentamos un POST de respaldo (algún backends usan este patrón)
      if (!response.ok) {
        console.warn('Segundo intento falló, intentando POST /api/employees/deleteByIdentification ...');
        response = await fetch('http://localhost:8080/api/employees/deleteByIdentification', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ identification: String(id) })
        });
      }

      if (response.ok) {
        await fetchData();
        alert('Empleado eliminado exitosamente');
      } else {
        const text = await response.text().catch(() => '');
        console.error('Eliminar empleado fallo:', response.status, text);
        // Mostrar mensaje más legible al usuario
        let userMsg = 'No se pudo eliminar el empleado.';
        try {
          const j = JSON.parse(text || '{}');
          userMsg = j.message || j.error || text || userMsg;
        } catch {
          userMsg = text || userMsg;
        }
        alert(userMsg);
      }
    } catch (err) {
      console.error('Error al eliminar empleado:', err);
      alert('Error al eliminar el empleado (ver consola)');
    }
  };
  // eliminarEmployee definida arriba; cambiarEstado eliminado (no se usa)


  // Las funciones de generación de PDF se han movido a src/pages/reportes/Reportes.tsx

  return (
    <div className="d-flex" style={{ minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      {/* SIDEBAR */}
      <div className="bg-dark text-white p-4 shadow" style={{ width: '280px', background: '#1a1f2b' }}>
        <h3 className="text-center fw-bold mb-5" style={{ color: '#7FFFD4' }}>ROOM_911</h3>
        <nav className="nav flex-column gap-2">
          <button className={`btn text-start p-3 border-0 ${seccionActiva === 'dash' ? 'btn-primary' : 'text-white opacity-75'}`} onClick={() => setSeccionActiva('dash')}>📊 Inicio</button>
          <button className={`btn text-start p-3 border-0 ${seccionActiva === 'admins' ? 'btn-primary' : 'text-white opacity-75'}`} onClick={() => setSeccionActiva('admins')}>👥 Empleados</button>
          <button className={`btn text-start p-3 border-0 ${seccionActiva === 'departamentos' ? 'btn-primary' : 'text-white opacity-75'}`} onClick={() => setSeccionActiva('departamentos')}>🏢 Departamentos</button>
          <button className={`btn text-start p-3 border-0 ${seccionActiva === 'reportes' ? 'btn-primary' : 'text-white opacity-75'}`} onClick={() => setSeccionActiva('reportes')}>📄 Reportes</button>
          <button className={`btn text-start p-3 border-0 ${seccionActiva === 'cargaMasiva' ? 'btn-primary' : 'text-white opacity-75'}`} onClick={() => setSeccionActiva('cargaMasiva')}>📤 Carga Masiva</button>
          <button className={`btn text-start p-3 border-0 ${seccionActiva === 'administradores' ? 'btn-primary' : 'text-white opacity-75'}`} onClick={() => setSeccionActiva('administradores')}>🔐 Administradores</button>
        </nav>
        <button className="btn btn-outline-danger w-100 mt-5 fw-bold" onClick={alSalir}>SALIR</button>
      </div>

      {/* CONTENIDO PRINCIPAL */}
      <div className="flex-grow-1 p-5 overflow-auto">
        
        {seccionActiva === 'dash' && (
          <div>
            <div className="row g-4 text-white text-center mb-5">
                <div className="col-md-4">
                  <div
                    role="button"
                    onClick={() => { setFilterStatus('Todos'); setSeccionActiva('dash'); }}
                    className={`card border-0 shadow-sm p-4 rounded-4 ${filterStatus === 'Todos' ? 'border border-3' : ''}`}
                    style={{ backgroundColor: '#0d6efd', color: '#fff', cursor: 'pointer' }}
                  >
                    <h6 className="fw-bold opacity-75">TOTAL</h6>
                    <h2 className="display-5 fw-bold">{total}</h2>
                  </div>
                </div>
                <div className="col-md-4">
                  <div
                    role="button"
                    onClick={() => { setFilterStatus('Autorizado'); setSeccionActiva('dash'); }}
                    className={`card border-0 shadow-sm p-4 rounded-4 ${filterStatus === 'Autorizado' ? 'border border-3' : ''}`}
                    style={{ backgroundColor: '#198754', color: '#fff', cursor: 'pointer' }}
                  >
                    <h6 className="fw-bold opacity-75">AUTORIZADOS</h6>
                    <h2 className="display-5 fw-bold">{autorizados}</h2>
                  </div>
                </div>
                <div className="col-md-4">
                  <div
                    role="button"
                    onClick={() => { setFilterStatus('Denegado'); setSeccionActiva('dash'); }}
                    className={`card border-0 shadow-sm p-4 rounded-4 ${filterStatus === 'Denegado' ? 'border border-3' : ''}`}
                    style={{ backgroundColor: '#dc3545', color: '#fff', cursor: 'pointer' }}
                  >
                    <h6 className="fw-bold opacity-75">DENEGADOS</h6>
                    <h2 className="display-5 fw-bold">{denegados}</h2>
                  </div>
                </div>
            </div>
            {/* Tabla de empleados completa en el Dashboard */}
            <div className="card border-0 shadow-sm rounded-4 p-4 mt-4">
              <h4 className="fw-bold mb-3">Lista de Empleados</h4>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <div>Filtro: <strong>{filterStatus}</strong></div>
                <div>
                  {filterStatus !== 'Todos' && <button className="btn btn-sm btn-outline-secondary" onClick={() => setFilterStatus('Todos')}>Limpiar filtro</button>}
                </div>
              </div>
              <div className="table-responsive">
                <table className="table table-hover">
                  <thead className="table-light">
                    <tr>
                      <th>ID</th>
                      <th>Nombre</th>
                      <th>Departamento</th>
                      <th>Estado</th>
                      <th className="text-end">Acciones</th>
                    </tr>
                  </thead>
                  <tbody>
                    {employees.filter(e => filterStatus === 'Todos' || getStatus(e) === filterStatus).map((emp, idx) => (
                      <tr key={idx}>
                        <td>{emp.identification}</td>
                        <td>{emp.firstName} {emp.lastName}</td>
                        <td>{departamentos[emp.departmentId] || emp.department_name || 'Sistemas'}</td>
                        <td><span className={`badge ${getStatus(emp) === 'Autorizado' ? 'bg-success' : getStatus(emp) === 'Denegado' ? 'bg-danger' : 'bg-secondary'}`}>{getStatus(emp)}</span></td>
                        <td className="text-end">
                          <button className="btn btn-sm btn-info me-2" onClick={() => { setAdminsMode('editar'); setSeccionActiva('admins'); }}>Editar</button>
                          <button className="btn btn-sm btn-danger" onClick={() => eliminarEmpleado(emp.employee_id !== undefined ? emp.employee_id : emp.identification)}>
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {seccionActiva === 'admins' && (
          <div className="card border-0 shadow-sm rounded-4 p-4">
            <div className="d-flex gap-3 mb-4">
              <button className={`btn ${adminsMode === 'registrar' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setAdminsMode('registrar')}>Registrar</button>
              <button className={`btn ${adminsMode === 'editar' ? 'btn-primary' : 'btn-outline-primary'}`} onClick={() => setAdminsMode('editar')}>Editar</button>
            </div>

            {adminsMode === 'registrar' ? (
              <div>
                <h4 className="fw-bold mb-4">➕ Registrar Nuevo Empleado</h4>
                <form onSubmit={registrarEmpleado} className="p-4 bg-light rounded-3">
                  <div className="row g-3">
                    <div className="col-md-6">
                      <label className="form-label fw-bold">ID</label>
                      <input type="text" className="form-control" placeholder="Ej: 1ca023456789" value={nuevoEmp.identification} onChange={e => setNuevoEmp({...nuevoEmp, identification: e.target.value})} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Departamento</label>
                      <select className="form-control" value={nuevoEmp.departmentId} onChange={e => setNuevoEmp({...nuevoEmp, departmentId: parseInt(e.target.value)})}>
                        <option value={1}>Sistemas</option>
                        <option value={2}>Recursos Humanos</option>
                        <option value={3}>Finanzas</option>
                        <option value={4}>Ventas</option>
                      </select>
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Nombre</label>
                      <input type="text" className="form-control" placeholder="Ej: Juan" value={nuevoEmp.firstName} onChange={e => setNuevoEmp({...nuevoEmp, firstName: e.target.value})} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Apellido</label>
                      <input type="text" className="form-control" placeholder="Ej: Pérez" value={nuevoEmp.lastName} onChange={e => setNuevoEmp({...nuevoEmp, lastName: e.target.value})} required />
                    </div>
                    <div className="col-md-6">
                      <label className="form-label fw-bold">Estado</label>
                      <select className="form-control" value={nuevoEmp.status} onChange={e => setNuevoEmp({...nuevoEmp, status: e.target.value as 'Autorizado' | 'Denegado'})}>
                        <option value="Autorizado">Autorizado</option>
                        <option value="Denegado">Denegado</option>
                      </select>
                    </div>
                    <div className="col-md-6 d-grid">
                      <label className="form-label">&nbsp;</label>
                      <button type="submit" className="btn btn-pastel-green w-100">REGISTRAR EMPLEADO</button>
                    </div>
                  </div>
                </form>
              </div>
            ) : (
              <div>
                <h4 className="fw-bold mb-4">📋 Editar Empleados</h4>
                <div className="table-responsive">
                  <table className="table table-sm table-hover align-middle">
                    <thead className="table-light">
                      <tr>
                        <th style={{ width: '15%' }}>ID</th>
                        <th style={{ width: '15%' }}>Nombre</th>
                        <th style={{ width: '15%' }}>Apellido</th>
                        <th style={{ width: '18%' }}>Departamento</th>
                        <th style={{ width: '12%' }}>Estado</th>
                        <th style={{ width: '25%' }} className="text-end">Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {employees.map((emp, idx) => (
                        <tr key={idx}>
                          <td style={{ width: '15%' }} className="text-truncate">{emp.identification}</td>
                          <td style={{ width: '15%' }}>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              defaultValue={emp.firstName}
                              onChange={e => { emp.firstName = e.target.value; }}
                            />
                          </td>
                          <td style={{ width: '15%' }}>
                            <input
                              type="text"
                              className="form-control form-control-sm"
                              defaultValue={emp.lastName}
                              onChange={e => { emp.lastName = e.target.value; }}
                            />
                          </td>
                          <td style={{ width: '18%' }}>
                            <select
                              className="form-select form-select-sm"
                              defaultValue={String(emp.departmentId)}
                              onChange={e => { emp.departmentId = parseInt(e.target.value); }}
                            >
                              <option value={1}>Sistemas</option>
                              <option value={2}>Recursos Humanos</option>
                              <option value={3}>Finanzas</option>
                              <option value={4}>Ventas</option>
                            </select>
                          </td>
                          <td style={{ width: '12%' }}>
                            <select
                              className="form-select form-select-sm"
                              defaultValue={getStatus(emp)}
                              onChange={e => { emp.status = e.target.value as 'Autorizado' | 'Denegado'; }}
                            >
                              <option value="Autorizado">Autorizado</option>
                              <option value="Denegado">Denegado</option>
                            </select>
                          </td>
                          <td style={{ width: '25%' }} className="text-end">
                            <button
                              className="btn btn-sm btn-success"
                              onClick={async () => {
                                const idToUse = emp.employee_id ?? emp.identification;
                                try {
                                  const payload = { ...emp, department_name: departamentos[emp.departmentId] };
                                  const res = await fetch(
                                    `http://localhost:8080/api/employees/${encodeURIComponent(String(idToUse))}`,
                                    {
                                      method: 'PUT',
                                      headers: { 'Content-Type': 'application/json' },
                                      body: JSON.stringify(payload)
                                    }
                                  );
                                  if (res.ok) {
                                    await fetchData();
                                    alert('Empleado actualizado');
                                  } else {
                                    const txt = await res.text().catch(() => '');
                                    alert(txt || 'Error al guardar');
                                  }
                                } catch (err) {
                                  console.error(err);
                                  alert('Error de red');
                                }
                              }}
                            >
                              Guardar
                            </button>
                            <button
                              className="btn btn-sm btn-secondary ms-2"
                              onClick={async () => { await fetchData(); }}
                            >
                              Cancelar
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {seccionActiva === 'departamentos' && (
          <div>
            <Departamentos />
          </div>
        )}

        {seccionActiva === 'reportes' && (
          <Reportes employees={employees} total={total} autorizados={autorizados} denegados={denegados} />
        )}

        {seccionActiva === 'cargaMasiva' && (
          <CargaMasiva />
        )}

        {seccionActiva === 'administradores' && (
          <Administradores />
        )}
      </div>
    </div>
  );
};

export default Dashboard;



