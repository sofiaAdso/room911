import { useState } from "react";
import { apiService } from "../../service/authService";


const Administradores = () => {
  const [cargando, setCargando] = useState(false);
  
  // Formulario
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [roleName, setRoleName] = useState("ROLE_ADMIN"); // Rol por defecto
  const [mensaje, setMensaje] = useState("");
  const [tipoMensaje, setTipoMensaje] = useState<"success" | "error">("success");

  const colorAguaMarina = "#7FFFD4";

  const registrarAdministrador = async () => {
    setMensaje("");
    
    // Validaciones
    if (!username.trim() || !password.trim()) {
      setMensaje("Por favor complete todos los campos");
      setTipoMensaje("error");
      return;
    }

    if (password !== confirmPassword) {
      setMensaje("Las contraseñas no coinciden");
      setTipoMensaje("error");
      return;
    }

    if (password.length < 6) {
      setMensaje("La contraseña debe tener al menos 6 caracteres");
      setTipoMensaje("error");
      return;
    }

    setCargando(true);

    try {
      const resultado = await apiService.registerAdmin(username, password, roleName);

      if (resultado.success) {
        setMensaje(`✅ ${resultado.message || "Administrador registrado exitosamente"}`);
        setTipoMensaje("success");
        setUsername("");
        setPassword("");
        setConfirmPassword("");
        setRoleName("ROLE_ADMIN");
      } else {
        setMensaje(`Error: ${resultado.message || "No se pudo registrar el administrador"}`);
        setTipoMensaje("error");
      }
    } catch (error) {
      console.error("Error al registrar administrador:", error);
      setMensaje("Error al registrar administrador");
      setTipoMensaje("error");
    } finally {
      setCargando(false);
    }
  };

  return (
    <div className="container-fluid py-4">
      {/* Mensaje */}
      {mensaje && (
        <div
          className={`alert ${tipoMensaje === "success" ? "alert-success" : "alert-danger"} py-2 mb-3`}
          style={{ borderRadius: "8px" }}
        >
          {mensaje}
        </div>
      )}

      {/* Formulario de Registro */}
      <div
        className="card p-4 mx-auto"
        style={{
          backgroundColor: "#ffffff",
          border: "1px solid #e0e0e0",
          borderRadius: "12px",
          maxWidth: "600px"
        }}
      >
        <h5 className="mb-4" style={{ color: "#333", fontWeight: 600 }}>
          ➕ Registrar Nuevo Administrador
        </h5>
        
        <div className="mb-3">
          <label className="form-label fw-semibold small">Usuario</label>
          <input
            type="text"
            className="form-control"
            placeholder="Ej: admin_usuario"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px" }}
          />
        </div>
        
        <div className="mb-3">
          <label className="form-label fw-semibold small">Contraseña</label>
          <input
            type="password"
            className="form-control"
            placeholder="Mínimo 6 caracteres"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px" }}
          />
        </div>
        
        <div className="mb-3">
          <label className="form-label fw-semibold small">Confirmar Contraseña</label>
          <input
            type="password"
            className="form-control"
            placeholder="Repetir contraseña"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            style={{ borderRadius: "8px", padding: "10px" }}
          />
        </div>
        
        <button
          className="btn btn-lg w-100"
          style={{
            backgroundColor: colorAguaMarina,
            color: "#121212",
            fontWeight: 600,
            borderRadius: "8px",
            border: "none",
            padding: "12px"
          }}
          onClick={registrarAdministrador}
          disabled={cargando}
        >
          {cargando ? "REGISTRANDO..." : "REGISTRAR ADMINISTRADOR"}
        </button>
      </div>
    </div>
  );
};

export default Administradores;
