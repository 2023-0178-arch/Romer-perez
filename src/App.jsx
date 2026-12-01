import { useEffect, useState } from 'react';
import Header from './components/Header.jsx';
import ModeSelector, { MODOS } from './components/ModeSelector.jsx';
import SimulationForm from './components/SimulationForm.jsx';
import ResultPanel from './components/ResultPanel.jsx';
import HistoryList from './components/HistoryList.jsx';
import useLocalStorage from './hooks/useLocalStorage.js';
import { calcular } from './utils/finance.js';

const INICIAL = {
  capital: '250000',
  tasa: '14',
  plazo: '3',
  unidad: 'anios',
  aporte: '5000',
  frecuencia: 'mensual',
};

export default function App() {
  const [modo, setModo] = useState('prestamo');
  const [datos, setDatos] = useState({ ...INICIAL });
  const [resultado, setResultado] = useState(null);
  const [errores, setErrores] = useState({});
  const [aviso, setAviso] = useState('');
  const [moneda, setMoneda] = useLocalStorage('clarofin-moneda', 'DOP');
  const [tema, setTema] = useLocalStorage('clarofin-tema', 'claro');
  const [historial, setHistorial] = useLocalStorage('clarofin-historial', []);

  // Efecto 1: actualiza el título de la pestaña según el modo activo.
  useEffect(() => {
    const titulo = MODOS.find((m) => m.valor === modo)?.titulo;
    document.title = `${titulo} · ClaroFin`;
  }, [modo]);

  // Efecto 2: aplica el tema al documento.
  useEffect(() => {
    document.documentElement.dataset.tema = tema;
  }, [tema]);

  const limpiarResultado = () => {
    setResultado(null);
    setAviso('');
  };

  const cambiarModo = (nuevo) => {
    setModo(nuevo);
    setErrores({});
    limpiarResultado();
  };

  const cambiarCampo = (campo, valor) => {
    setDatos((prev) => ({ ...prev, [campo]: valor }));
    setErrores((prev) => ({ ...prev, [campo]: undefined }));
    limpiarResultado();
  };

  const enviar = (evento) => {
    evento.preventDefault();
    try {
      const r = calcular(modo, datos);
      setResultado(r);
      setErrores({});
      setAviso('');
      const registro = {
        id: Date.now(),
        modo,
        moneda,
        datos: { ...datos },
        valor: r.principal.valor,
      };
      setHistorial((prev) => [registro, ...prev].slice(0, 5));
    } catch (err) {
      setResultado(null);
      setErrores(err.campos ?? {});
      setAviso(err.message);
    }
  };

  const reiniciar = () => {
    setDatos({ ...INICIAL });
    setErrores({});
    limpiarResultado();
  };

  const cargarDelHistorial = (item) => {
    setModo(item.modo);
    setDatos({ ...INICIAL, ...item.datos });
    setMoneda(item.moneda);
    setErrores({});
    setAviso('');
    setResultado(calcular(item.modo, { ...INICIAL, ...item.datos }));
  };

  return (
    <>
      <Header moneda={moneda} onMonedaChange={setMoneda} tema={tema} onTemaChange={setTema} />
      <main className="shell">
        <section className="intro">
          <span className="eyebrow">Simulador financiero personal</span>
          <h1>
            Tus números, <em>claros</em>.
          </h1>
          <p>Compara préstamos, intereses y planes de ahorro antes de tomar una decisión.</p>
        </section>

        <ModeSelector valor={modo} onChange={cambiarModo} />

        {aviso && (
          <p className="alert" role="alert">
            {aviso}
          </p>
        )}

        <div className="layout">
          <SimulationForm
            modo={modo}
            datos={datos}
            errores={errores}
            moneda={moneda}
            onCampo={cambiarCampo}
            onSubmit={enviar}
            onReset={reiniciar}
          />
          <div className="stack">
            <ResultPanel resultado={resultado} modo={modo} moneda={moneda} />
            <HistoryList historial={historial} onCargar={cargarDelHistorial} onBorrar={() => setHistorial([])} />
          </div>
        </div>
      </main>
      <footer className="shell footer">ClaroFin · Proyecto educativo con React + Vite</footer>
    </>
  );
}
