import { useState } from "react";
import { apiService } from "../service/authService";

interface LoginProps {
  alEntrarAdmin: () => void;           
  alEntrarEmpleado: (id: string) => void; 
}

const Login = ({ alEntrarAdmin }: LoginProps) => {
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
        
        // Validar que el empleado existe y obtener su estado de acceso
        try {
          const resultado = await apiService.validateEmployeeId(internal_id);
          if (resultado.success) {
            // El usuario existe, ahora verificar si tiene acceso
            if (resultado.access_status === 'Authorized') {
              // Usuario autorizado - mostrar mensaje de acceso permitido
              setMensajeError("✅ ACCESO PERMITIDO");
            } else {
              // Usuario existe pero acceso denegado
              setMensajeError("❌ ACCESO DENEGADO");
            }
          } else {
            // Usuario no existe
            setMensajeError("❌ USUARIO NO EXISTE");
          }
        } catch {
          setMensajeError("❌ USUARIO NO EXISTE");
        }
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
    } catch (err) {
      console.error("Error en login:", err);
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


      </div>

      <button 
        className="btn fw-bold w-100"
        style={{ 
          backgroundColor: '#0A8070',
          color: colorAguaMarina,
          border: `2px solid ${colorAguaMarina}`,
          borderRadius: '8px',
          padding: '12px 16px',
          fontSize: '0.95rem',
          fontWeight: 600,
          transition: 'all 0.3s ease',
          boxShadow: `0 4px 15px rgba(10, 128, 112, 0.3)`
        }}
        disabled={cargando}
        onMouseOver={(e) => {
          if (!cargando) {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 6px 20px rgba(127, 255, 212, 0.4)`;
            e.currentTarget.style.backgroundColor = '#0C9F85';
          }
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = `0 4px 15px rgba(10, 128, 112, 0.3)`;
          e.currentTarget.style.backgroundColor = '#0A8070';
        }}
        onClick={manejarAccion}
      >
        {cargando ? (
          <span className="spinner-border spinner-border-sm me-2"></span>
        ) : null}
        {cargando ? "PROCESANDO..." : "VALIDAR ACCESO"}
      </button>

      {mensajeError && (
        mensajeError.includes('PERMITIDO') ? (
          <div className="alert py-2 mt-3 small text-center bg-success bg-opacity-10 border-success text-success" style={{ borderRadius: '8px' }}>
            <strong>✅ ÉXITO:</strong> {mensajeError}
          </div>
        ) : (
          <div className="alert alert-danger py-2 mt-3 small text-center bg-danger bg-opacity-10 border-danger text-danger" style={{ borderRadius: '8px' }}>
            <strong>⚠ ERROR:</strong> {mensajeError}
          </div>
        )
      )}

      <div className="mt-4 text-center pt-3">
        <button 
          className="btn fw-bold w-100"
          style={{ 
            backgroundColor: '#0A8070',
            color: colorAguaMarina,
            border: `2px solid ${colorAguaMarina}`,
            borderRadius: '8px',
            padding: '10px 16px',
            fontSize: '0.9rem',
            fontWeight: 600,
            transition: 'all 0.3s ease',
            boxShadow: `0 4px 15px rgba(10, 128, 112, 0.3)`
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-2px)';
            e.currentTarget.style.boxShadow = `0 6px 20px rgba(127, 255, 212, 0.4)`;
            e.currentTarget.style.backgroundColor = '#0C9F85';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = `0 4px 15px rgba(10, 128, 112, 0.3)`;
            e.currentTarget.style.backgroundColor = '#0A8070';
          }}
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