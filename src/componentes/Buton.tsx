import React from "react";

interface ButtonProps {
  text?: string;
  children?: React.ReactNode;
  // Corregimos el 'any' por el tipo de evento real de React
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void; 
  type?: "button" | "submit" | "reset";
  variant?: "primary" | "secondary" | "success" | "danger";
  disabled?: boolean;
}

const Buton: React.FC<ButtonProps> = ({
  children,
  text,
  onClick,
  type = "button",
  variant = "primary",
  disabled = false,
}) => {
  const colorAguaMarina = "#7FFFD4";

  // Usamos 'variant' para que el linter no marque error de variable no usada
  const obtenerColor = () => {
    if (disabled) return "#555";
    if (variant === "danger") return "#ff4d4d";
    return colorAguaMarina;
  };

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className="btn w-100 fw-bold py-2 mt-3"
      style={{
        backgroundColor: obtenerColor(),
        color: "#000",
        border: "none",
        borderRadius: "8px",
        transition: "0.3s"
      }}
    >
      {children || text}
    </button>
  );
};

export default Buton;