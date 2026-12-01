import { useEffect, useState } from 'react';

// Hook personalizado: funciona como useState, pero guarda el valor
// en localStorage para que sobreviva al recargar la página.
export default function useLocalStorage(clave, valorInicial) {
  const [valor, setValor] = useState(() => {
    try {
      const guardado = window.localStorage.getItem(clave);
      return guardado !== null ? JSON.parse(guardado) : valorInicial;
    } catch {
      return valorInicial;
    }
  });

  // Cada vez que cambia el valor, se sincroniza con localStorage.
  useEffect(() => {
    try {
      window.localStorage.setItem(clave, JSON.stringify(valor));
    } catch {
      // Si el navegador bloquea el almacenamiento, la app sigue funcionando.
    }
  }, [clave, valor]);

  return [valor, setValor];
}
