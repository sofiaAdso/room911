import { useState } from "react";
import Buton from "../componentes/Buton";

interface IntentoAcceso {
  id: string;
  fecha: string;
  hora: string;
  identification: string;
  nombre: string;
  resultado: 'Éxito' | 'Rechazado';
}

interface Employee {
  employee_id: number;
  identification: string;
  first_name: string;
  last_name: string;
  department_name: string;
  access_status: 'Authorized' | 'Denied';
}


const AccesoRoom911 = ({ alVolver }: { alVolver: () => void }) => {
  const [idDigitado, setIdDigitado] = useState("");
  const colorAguaMarina = "#7FFFD4";

  // Simulación de base de datos (Requerimiento 3: Evaluar entrada)
  const empleadosAutorizados = ["1", "2"]; 

    const employees: Employee[] = [
      { employee_id: 1, identification: '1023456789', first_name: 'Juan', last_name: 'Perez', department_name: 'Producción', access_status: 'Authorized' },
      { employee_id: 2, identification: '1034567890', first_name: 'Maria', last_name: 'Gomez', department_name: 'Ventas', access_status: 'Denied' },
      { employee_id: 3, identification: '1045678901', first_name: 'Carlos', last_name: 'Lopez', department_name: 'IT', access_status: 'Authorized' },
      { employee_id: 4, identification: '1022888109', first_name: 'Andres', last_name: 'Cortes', department_name: 'RRHH', access_status: 'Authorized' },
      { employee_id: 5, identification: '1029984629', first_name: 'sofia', last_name: 'gonzalez', department_name: 'Administración', access_status: 'Denied' }
    ];

  const procesarAcceso = () => {
   if (!idDigitado) return;

    const esAutorizado = empleadosAutorizados.includes(idDigitado);
    const empleado = employees.find(emp => emp.employee_id.toString() === idDigitado);

    const dataAcesso: IntentoAcceso[] = JSON.parse(localStorage.getItem('historialAccesos') || '[]');
    
    const nuevoIntento: IntentoAcceso = {
      id: empleado?.identification || "Desconocido",
      fecha: new Date().toLocaleDateString(),
      hora: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      identification: idDigitado,
      nombre: empleado ? `${empleado.first_name} ${empleado.last_name}` : "Nombre Desconocido",
      resultado: esAutorizado ? "Éxito" : "Rechazado"
    };

    dataAcesso.push(nuevoIntento);
    localStorage.setItem('historialAccesos', JSON.stringify(dataAcesso));

    setIdDigitado("");

    alert(esAutorizado ? "✅ BIENVENIDO AL ROOM_911" : "❌ ACCESO DENEGADO");
  };

  return (
    <div className="container py-5">
      <div className="card mx-auto p-4 mb-5" style={{ 
        maxWidth: "400px", backgroundColor: "#121212", border: `2px solid ${colorAguaMarina}`, color: "white" 
      }}>
        <h3 className="text-center mb-4" style={{ color: colorAguaMarina }}>LECTOR DE CARNET</h3>
        <input 
          type="text" 
          className="form-control bg-dark text-white text-center mb-3"
          placeholder="PASE SU CARNET (ID)"
          value={idDigitado}
          onChange={(e) => setIdDigitado(e.target.value)}
        />
        <Buton onClick={procesarAcceso}>VALIDAR ENTRADA</Buton>
        <button className="btn btn-link text-secondary w-100 mt-2" onClick={alVolver}>Volver al Login</button>
      </div>
    </div>
  );
};

export default AccesoRoom911;