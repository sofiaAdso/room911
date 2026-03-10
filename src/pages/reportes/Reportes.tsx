import { useState, useMemo, useEffect, useCallback } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

interface Empleado {
  employee_id?: number;
  identification: string;
  firstName: string;
  lastName: string;
  department_name: string;
  departmentId: number;
  status: 'Autorizado' | 'Denegado';
}

interface IntentoAcceso {
  id: string;
  fecha: string;
  hora: string;
  identification: string;
  nombre: string;
  resultado: 'Éxito' | 'Rechazado';
}

interface Props {
  employees: Empleado[];
  total: number;
  autorizados: number;
  denegados: number;
}

const Reportes = ({ employees, total, autorizados, denegados }: Props) => {
  const [selectedDept, setSelectedDept] = useState<string>('Todos');
  const [onlyAuthorized, setOnlyAuthorized] = useState<boolean>(false);
  const [departamentosList, setDepartamentosList] = useState<string[]>(['Todos']);
  const [historico, setHistorico] = useState<IntentoAcceso[]>(() => {
    const saved = localStorage.getItem('historialAccesos');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return [];
      }
    }
    return [];
  });
  const [activeTab, setActiveTab] = useState<'reportes' | 'historial'>('reportes');

  // Cargar departamentos desde el backend
  useEffect(() => {
    const cargarDepartamentos = async () => {
      try {
        console.log('Intentando cargar departamentos desde backend...');
        const response = await fetch('http://localhost:8080/api/departments');
        console.log('Respuesta recibida:', response.status, response.ok);
        
        if (response.ok) {
          const data = await response.json();
          console.log('Departamentos recibidos del backend:', data);
          console.log('Cantidad de departamentos:', data.length);
          
          const nombres = data.map((d: { department_name: string }) => d.department_name);
          console.log('Nombres extraídos:', nombres);
          
          const listaFinal = ['Todos', ...nombres];
          console.log('Lista final de departamentos:', listaFinal);
          setDepartamentosList(listaFinal);
        } else {
          console.warn('Backend no disponible, usando departamentos de empleados cargados');
          // Fallback: extraer departamentos únicos de los empleados
          const deptSet = new Set<string>();
          employees.forEach(emp => {
            if (emp.department_name && emp.department_name.trim() !== '') {
              deptSet.add(emp.department_name);
            }
          });
          const deptArray = Array.from(deptSet).sort();
          console.log('Departamentos extraídos de empleados:', deptArray);
          setDepartamentosList(['Todos', ...deptArray]);
        }
      } catch (error) {
        console.error('Error cargando departamentos desde backend:', error);
        console.log('Usando fallback: extrayendo de empleados');
        // Fallback: extraer departamentos únicos de los empleados
        const deptSet = new Set<string>();
        employees.forEach(emp => {
          if (emp.department_name && emp.department_name.trim() !== '') {
            deptSet.add(emp.department_name);
          }
        });
        const deptArray = Array.from(deptSet).sort();
        console.log('Departamentos extraídos de empleados (fallback):', deptArray);
        setDepartamentosList(['Todos', ...deptArray]);
      }
    };
    cargarDepartamentos();
  }, [employees]);

  const agregarIntento = useCallback((identification: string, nombre: string, resultado: 'Éxito' | 'Rechazado') => {
    const ahora = new Date();
    const nuevoIntento: IntentoAcceso = {
      id: Date.now().toString(),
      fecha: ahora.toLocaleDateString('es-ES'),
      hora: ahora.toLocaleTimeString('es-ES'),
      identification,
      nombre,
      resultado
    };
    setHistorico(prev => {
      const actualizado = [nuevoIntento, ...prev];
      localStorage.setItem('historialAccesos', JSON.stringify(actualizado));
      return actualizado;
    });
  }, []);

  // Exponer función globalmente para AccesoRoom911
  useEffect(() => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (window as any).agregarIntentoAcceso = agregarIntento;
  }, [agregarIntento]);

  const filtered = useMemo(() => {
    return employees.filter(e => {
      if (selectedDept !== 'Todos' && e.department_name !== selectedDept) return false;
      if (onlyAuthorized && e.status !== 'Autorizado') return false;
      return true;
    });
  }, [employees, selectedDept, onlyAuthorized]);

  const generarReportePDF = () => {
    const doc = new jsPDF();
    const fechaActual = new Date().toLocaleDateString('es-ES');
    doc.setFontSize(16);
    doc.text('REPORTE DE EMPLEADOS', 14, 15);
    doc.setFontSize(10);
    doc.text(`Fecha: ${fechaActual}`, 14, 25);

    const tableData = filtered.map(emp => [
      emp.identification,
      `${emp.firstName} ${emp.lastName}`,
      emp.department_name || '',
      emp.status
    ]);

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (doc as any).autoTable({
      head: [['ID', 'Nombre', 'Departamento', 'Estado']],
      body: tableData,
      startY: 35,
      theme: 'grid',
      headStyles: { fillColor: [58, 134, 255], textColor: 255 },
      bodyStyles: { textColor: 0 },
      alternateRowStyles: { fillColor: [240, 240, 240] }
    });

    doc.save(`reporte-empleados-${selectedDept}-${fechaActual}.pdf`);
  };

  const generarResumenPDF = () => {
    const doc = new jsPDF();
    const fechaActual = new Date().toLocaleDateString('es-ES');
    doc.setFontSize(16);
    doc.text('RESUMEN DE ACCESO', 14, 15);
    doc.setFontSize(10);
    doc.text(`Fecha: ${fechaActual}`, 14, 25);

    const totalF = filtered.length;
    const autorizadosF = filtered.filter(e => e.status === 'Autorizado').length;
    const denegadosF = filtered.filter(e => e.status === 'Denegado').length;

    doc.text(`Total de Empleados (filtro): ${totalF}`, 14, 35);
    doc.text(`Autorizados: ${autorizadosF}`, 14, 45);
    doc.text(`Denegados: ${denegadosF}`, 14, 55);
    doc.setFontSize(12);
    doc.text('Estadísticas:', 14, 70);
    const porcentajeAutorizados = totalF > 0 ? ((autorizadosF / totalF) * 100).toFixed(2) : '0';
    doc.setFontSize(10);
    doc.text(`Porcentaje Autorizado: ${porcentajeAutorizados}%`, 14, 80);
    doc.text(`Porcentaje Denegado: ${(100 - parseFloat(String(porcentajeAutorizados))).toFixed(2)}%`, 14, 90);
    doc.save(`resumen-acceso-${selectedDept}-${fechaActual}.pdf`);
  };

  const exportCSV = () => {
    const headers = ['ID','Nombre','Departamento','Estado'];
    const rows = filtered.map(e => [e.identification, `${e.firstName} ${e.lastName}`, e.department_name || '', e.status]);
    const csvContent = [headers, ...rows]
      .map(r => r.map(cell => `"${String(cell).replace(/"/g,'""')}"`).join(','))
      .join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `empleados-${selectedDept}-${new Date().toISOString().slice(0,10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-5">
      <h4 className="fw-bold mb-4 text-dark">📄 Reportes</h4>

      {/* Tabs */}
      <div className="mb-4 d-flex gap-2">
        <button 
          className={`btn ${activeTab === 'reportes' ? 'btn-primary' : 'btn-outline-secondary'}`}
          onClick={() => setActiveTab('reportes')}
        >
          📊 Reportes
        </button>
        <button 
          className={`btn ${activeTab === 'historial' ? 'btn-primary' : 'btn-outline-secondary'}`}
          onClick={() => setActiveTab('historial')}
        >
          📋 Historial de Intentos
        </button>
      </div>

      {/* TAB: REPORTES */}
      {activeTab === 'reportes' && (
        <>
          <p className="text-muted mb-2">Genera reportes en PDF con la información de empleados y estadísticas de acceso.</p>

          <div className="mb-3 d-flex gap-3 align-items-end">
            <div>
              <label className="form-label mb-1">Departamento</label>
              <select className="form-select" value={selectedDept} onChange={e => setSelectedDept(e.target.value)}>
                {departamentosList.map(d => (
                  <option key={d} value={d}>{d}</option>
                ))}
              </select>
            </div>

            <div>
              <div className="form-check mt-2">
                <input className="form-check-input" type="checkbox" checked={onlyAuthorized} onChange={e => setOnlyAuthorized(e.target.checked)} id="onlyAuth" />
                <label className="form-check-label" htmlFor="onlyAuth">Solo autorizados</label>
              </div>
            </div>

            <div className="ms-auto">
              <button className="btn btn-outline-secondary me-2" onClick={exportCSV}>Exportar CSV</button>
              <span className="text-muted">Mostrando {filtered.length} registros</span>
            </div>
          </div>

          <div className="row g-4">
            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 p-4" style={{ backgroundColor: '#e7f3ff' }}>
                <h5 className="fw-bold text-primary mb-3">📋 Reporte Completo</h5>
                <p className="text-muted mb-4">Descarga un PDF con la lista completa de todos los empleados registrados.</p>
                <button className="btn btn-primary w-100 fw-bold" onClick={generarReportePDF}>
                  Descargar Reporte Completo
                </button>
              </div>
            </div>

            <div className="col-md-6">
              <div className="card border-0 shadow-sm rounded-4 p-4" style={{ backgroundColor: '#f0fdf4' }}>
                <h5 className="fw-bold text-success mb-3">📊 Resumen Ejecutivo</h5>
                <p className="text-muted mb-4">Descarga un resumen con estadísticas de acceso y autorizaciones.</p>
                <button className="btn btn-success w-100 fw-bold" onClick={generarResumenPDF}>
                  Descargar Resumen
                </button>
              </div>
            </div>
          </div>

          <div className="mt-5 p-4 bg-light rounded-3">
            <h5 className="fw-bold text-dark mb-3">Estadísticas Actuales</h5>
            <div className="row">
              <div className="col-md-4 mb-3">
                <div className="p-3 bg-white rounded-2 border">
                  <p className="text-muted mb-1">Total de Empleados</p>
                  <h3 className="fw-bold text-primary">{total}</h3>
                </div>
              </div>
              <div className="col-md-4 mb-3">
                <div className="p-3 bg-white rounded-2 border">
                  <p className="text-muted mb-1">Autorizados</p>
                  <h3 className="fw-bold text-success">{autorizados}</h3>
                </div>
              </div>
              <div className="col-md-4 mb-3">
                <div className="p-3 bg-white rounded-2 border">
                  <p className="text-muted mb-1">Denegados</p>
                  <h3 className="fw-bold text-danger">{denegados}</h3>
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* TAB: HISTORIAL */}
      {activeTab === 'historial' && (
        <>
          <p className="text-muted mb-3">Registro de todos los intentos de acceso.</p>
          
          <div className="d-flex justify-content-end mb-3">
            <button 
              className="btn btn-outline-danger btn-sm"
              onClick={() => {
                setHistorico([]);
                localStorage.removeItem('historialAccesos');
              }}
            >
              Limpiar Historial
            </button>
          </div>

          {historico.length === 0 ? (
            <div className="alert alert-info" role="alert">
              No hay registros de intentos aún.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="table table-hover align-middle">
                <thead className="table-light">
                  <tr>
                    <th style={{ width: '18%' }}>Fecha</th>
                    <th style={{ width: '12%' }}>Hora</th>
                    <th style={{ width: '15%' }}>ID</th>
                    <th style={{ width: '25%' }}>Nombre</th>
                    <th style={{ width: '20%' }}>Resultado</th>
                    <th style={{ width: '10%' }}>Acción</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((intento) => (
                    <tr key={intento.id}>
                      <td>{intento.fecha}</td>
                      <td>{intento.hora}</td>
                      <td className="fw-bold">{intento.identification}</td>
                      <td>{intento.nombre}</td>
                      <td>
                        <span className={`badge ${intento.resultado === 'Éxito' ? 'bg-success' : 'bg-danger'}`}>
                          {intento.resultado}
                        </span>
                      </td>
                      <td>
                        <button 
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => {
                            const updated = historico.filter(h => h.id !== intento.id);
                            setHistorico(updated);
                            localStorage.setItem('historialAccesos', JSON.stringify(updated));
                          }}
                        >
                          ✕
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Reportes;
