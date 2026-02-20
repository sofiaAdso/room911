import { useState } from "react";
import Buton from "../componentes/Buton";
import { apiService } from "../service/authService";

interface LoginProps {
  alEntrarAdmin: () => void;           
  alEntrarEmpleado: (id: string) => void; 
}

const Login = ({ alEntrarAdmin, alEntrarEmpleado }: LoginProps) => {
  const [esVistaAdmin, setEsVistaAdmin] = useState(false);
  
  // Variables en inglés según Requerimiento C del documento
  const [internal_id, setInternalId] = useState(""); 
  const [username, setUsername] = useState("");      
  const [password, setPassword] = useState("");      
  const [mostrarPassword, setMostrarPassword] = useState(false);
  
  const [mensajeError, setMensajeError] = useState("");
  const [cargando, setCargando] = useState(false);
  const colorAguaMarina = "#7FFFD4";

  const manejarAccion = async () => {
    setMensajeError("");
    setCargando(true);

    try {
      if (!esVistaAdmin) {
        // --- FLUJO LECTOR (REQUERIMIENTO 4 Y B) ---
        if (!internal_id.trim()) {
          setMensajeError("POR FAVOR, INSERTE SU CARNET (ID).");
          setCargando(false);
          return;
        }
        // Llamamos a la función que activará la vista de acceso (Verde/Rojo)
        alEntrarEmpleado(internal_id);
      } else {
        // --- FLUJO ADMIN (CONSIDERACIÓN A) ---
        if (!username.trim() || !password.trim()) {
          setMensajeError("INGRESE CREDENCIALES ADMINISTRATIVAS.");
          setCargando(false);
          return;
        }

        const resultado = await apiService.validateAdminCredentials(username, password);
        
        if (resultado.success) {
          alEntrarAdmin();
        } else {
          setMensajeError(resultado.message || "ACCESO DENEGADO AL MÓDULO.");
        }
      }
    } catch (error) {
      console.error("Error en login:", error);
      setMensajeError("FALLO DE COMUNICACIÓN CON EL SERVIDOR.");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="card p-4 shadow-lg animate__animated animate__fadeIn" style={{ 
      width: "400px", backgroundColor: "#0b1120", 
      border: `2px solid ${colorAguaMarina}`, borderRadius: "24px", color: "white" 
    }}>
      <div className="text-center mb-4">
        <div className="mb-2" style={{ fontSize: "2rem" }}>
            {esVistaAdmin ? "🔒" : "💳"}
        </div>
        <h2 className="fw-bold m-0" style={{ color: colorAguaMarina, letterSpacing: '2px' }}>ROOM_911</h2>
        <p className="text-secondary small text-uppercase mt-1" style={{ fontSize: '0.7rem' }}>
          {esVistaAdmin ? "Módulo Administrativo" : "Lector de Carnet Corporativo"}
        </p>
      </div>

      <div className="py-2">
        {!esVistaAdmin ? (
          /* VISTA EMPLEADO: Simulación de Lector (Requerimiento B) */
          <div className="mb-4 text-center">
            <label className="mb-3 small d-block opacity-75">SISTEMA DE VALIDACIÓN PERIMETRAL</label>
            <input 
              type="text" 
              className="form-control bg-dark text-white text-center border-secondary shadow-none py-3 fs-4"
              placeholder="ID #"
              value={internal_id}
              autoFocus
              onChange={(e) => setInternalId(e.target.value)}
              style={{ borderRadius: "12px", border: '1px solid #334155' }}
            />
          </div>
        ) : (
          /* VISTA ADMIN: Seguridad de Módulo (Requerimiento 1) */
          <div className="mb-4">
            <div className="mb-3">
              <label className="small mb-1 opacity-75">USUARIO</label>
              <input 
                type="text" className="form-control bg-dark text-white border-secondary py-2"
                placeholder="admin_room_911"
                value={username} 
                onChange={(e) => setUsername(e.target.value)}
              />
            </div>
            <div className="mb-3">
              <label className="small mb-1 opacity-75">CONTRASEÑA</label>
              <div className="input-group">
                <input 
                  type={mostrarPassword ? "text" : "password"}
                  className="form-control bg-dark text-white border-secondary py-2"
                  placeholder="••••••••"
                  value={password} 
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="btn btn-outline-secondary"
                  onClick={() => setMostrarPassword(!mostrarPassword)}
                  style={{ borderColor: '#475569', color: colorAguaMarina }}
                >
                  {mostrarPassword ? "👁️" : "👁️‍🗨️"}
                </button>
              </div>
            </div>
          </div>
        )}

        <Buton onClick={manejarAccion} disabled={cargando}>
          {cargando ? (
            <span className="spinner-border spinner-border-sm me-2"></span>
          ) : null}
          {cargando ? "PROCESANDO..." : (esVistaAdmin ? "INGRESAR AL PANEL" : "VALIDAR IDENTIDAD")}
        </Buton>
      </div>

      {mensajeError && (
        <div className="alert alert-danger py-2 mt-3 small text-center bg-danger bg-opacity-10 border-danger text-danger">
          <strong>⚠ ERROR:</strong> {mensajeError}
        </div>
      )}

      <div className="mt-4 text-center border-top pt-3" style={{ borderColor: '#1e293b' }}>
        <button 
          className="btn btn-link btn-sm text-decoration-none fw-bold" 
          style={{ color: colorAguaMarina, fontSize: '0.8rem' }}
          onClick={() => {
            setEsVistaAdmin(!esVistaAdmin);
            setMensajeError("");
            setInternalId("");
          }}
        >
          {esVistaAdmin ? "← REGRESAR AL LECTOR" : "ACCESO ADMINISTRATIVO →"}
        </button>
      </div>
    </div>
  );
};

export default Login;