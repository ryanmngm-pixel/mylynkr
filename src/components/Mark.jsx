import { logoImage } from "./logo.js";

/* The MyLynkr logo, small and without its shadow. */
export default function Mark({ className = "" }) {
  return (
    <img
      className={`mark ${className}`}
      src={logoImage({ shadow: false, width: 120, aspect: 1.55, span: 3.5 })}
      alt=""
      draggable="false"
    />
  );
}
