import { useState, useRef } from 'react';

interface EmpleadoCSV {
  identification: string;
  firstName: string;
  lastName: string;
  departmentId: number;
  status: 'Autorizado' | 'Denegado';
}

const departamentos: { [key: number]: string } = {
  1: 'Sistemas',
  2: 'Recursos Humanos',
  3: 'Finanzas',
  4: 'Ventas'
};

const CargaMasiva = () => {
  const [cargando, setCargando] = useState(false);
  const [resultado, setResultado] = useState<{ exitosos: number; errores: number; mensaje: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const procesarCSV = async (file: File) => {
    try {
      setCargando(true);
      setResultado(null);

      const texto = await file.text();
      const lineas = texto.split('\n').filter(l => l.trim());

      if (lineas.length < 2) {
        setResultado({ exitosos: 0, errores: 0, mensaje: 'El archivo está vacío o no tiene encabezados.' });
        return;
      }

      const encabezados = lineas[0].split(',').map(h => h.trim().toLowerCase());
      const empleados: EmpleadoCSV[] = [];
      let erroresValidacion = 0;

      // Parsear CSV
      for (let i = 1; i < lineas.length; i++) {
        const valores = lineas[i].split(',').map(v => v.trim());

        if (valores.length < 5) continue;

        const idIdx = encabezados.indexOf('id');
        const nombreIdx = encabezados.indexOf('nombre');
        const apellidoIdx = encabezados.indexOf('apellido');
        const deptIdx = encabezados.indexOf('departamento') > -1 ? encabezados.indexOf('departamento') : encabezados.indexOf('departmentid');
        const estadoIdx = encabezados.indexOf('estado');

        if (
          idIdx === -1 ||
          nombreIdx === -1 ||
          apellidoIdx === -1 ||
          deptIdx === -1 ||
          estadoIdx === -1
        ) {
          erroresValidacion++;
          continue;
        }

        const identification = valores[idIdx];
        const firstName = valores[nombreIdx];
        const lastName = valores[apellidoIdx];
        const departmentId = parseInt(valores[deptIdx]) || 1;
        const status = (valores[estadoIdx].toLowerCase() === 'denegado' ? 'Denegado' : 'Autorizado') as 'Autorizado' | 'Denegado';

        if (!identification || !firstName || !lastName) {
          erroresValidacion++;
          continue;
        }

        empleados.push({
          identification,
          firstName,
          lastName,
          departmentId,
          status
        });
      }

      // Enviar empleados al servidor
      let exitosos = 0;
      let errores = 0;

      for (const emp of empleados) {
        try {
          const payload = {
            ...emp,
            department_name: departamentos[emp.departmentId] || 'Sistemas'
          };

          const res = await fetch('http://localhost:8080/api/employees', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
          });

          if (res.ok) {
            exitosos++;
          } else {
            errores++;
          }
        } catch {
          errores++;
        }
      }

      setResultado({
        exitosos,
        errores: errores + erroresValidacion,
        mensaje: `Carga completada: ${exitosos} empleados registrados, ${errores + erroresValidacion} errores.`
      });
    } catch (err) {
      console.error(err);
      setResultado({
        exitosos: 0,
        errores: 1,
        mensaje: 'Error al procesar el archivo CSV.'
      });
    } finally {
      setCargando(false);
    }
  };

  const manejarCambioArchivo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      procesarCSV(file);
    }
  };

  return (
    <div className="card border-0 shadow-sm rounded-4 p-4">
      <h4 className="fw-bold mb-4">📤 Carga Masiva de Empleados</h4>

      <div className="mb-4">
        <label className="form-label fw-bold">Seleccionar archivo CSV</label>
        <p className="text-muted small mb-3">
          El archivo debe tener las columnas: ID, Nombre, Apellido, Departamento (1-4), Estado (Autorizado/Denegado)
        </p>
        <input
          type="file"
          accept=".csv"
          className="form-control"
          ref={fileInputRef}
          onChange={manejarCambioArchivo}
          disabled={cargando}
        />
      </div>

      {cargando && (
        <div className="alert alert-info mb-4">
          <div className="spinner-border spinner-border-sm me-2" role="status">
            <span className="visually-hidden">Cargando...</span>
          </div>
          Procesando archivo...
        </div>
      )}

      {resultado && (
        <div className={`alert ${resultado.errores > 0 && resultado.exitosos === 0 ? 'alert-danger' : resultado.exitosos > 0 ? 'alert-success' : 'alert-warning'}`}>
          <h5 className="alert-heading">Resultado de la carga</h5>
          <p className="mb-0">{resultado.mensaje}</p>
          <hr />
          <div className="row">
            <div className="col-md-6">
              <strong>✅ Exitosos:</strong> {resultado.exitosos}
            </div>
            <div className="col-md-6">
              <strong>❌ Errores:</strong> {resultado.errores}
            </div>
          </div>
        </div>
      )}

      <div className="mt-4 p-3 bg-light rounded">
        <h6 className="fw-bold mb-3">Ejemplo de formato CSV:</h6>
        <pre style={{ fontSize: '0.85rem', overflow: 'auto' }}>
{`ID,Nombre,Apellido,Departamento,Estado
1023456789,Juan,Perez,1,Autorizado
1034567890,Maria,Gomez,2,Denegado
1045678901,Carlos,Lopez,3,Autorizado`}
        </pre>
      </div>
    </div>
  );
};

export default CargaMasiva;
