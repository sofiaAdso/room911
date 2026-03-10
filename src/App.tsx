import { useState } from "react";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";

function App() {
  const [vista, setVista] = useState<"login" | "admin" | "empleado">("login");

  const regresarAlInicio = () => setVista("login");

  if (vista === "admin") {
    return (
      // Mostrar Dashboard a pantalla completa (sin centrar)
      <div className="min-vh-100">
        <Dashboard alSalir={regresarAlInicio} />
      </div>
    );
  }

  return (
    <div className="min-vh-100 d-flex align-items-center justify-content-center bg-black">
      {vista === "login" && (
        <Login 
          alEntrarAdmin={() => setVista("admin")} 
          alEntrarEmpleado={() => setVista("login")} 
        />
      )}
    </div>
  );
}

export default App;