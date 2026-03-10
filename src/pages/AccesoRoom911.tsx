import { useState } from "react";

const AccesoRoom911 = () => {
  const [idDigitado, setIdDigitado] = useState("");
  const colorAguaMarina = "#7FFFD4";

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
      </div>
    </div>
  );
};

export default AccesoRoom911;