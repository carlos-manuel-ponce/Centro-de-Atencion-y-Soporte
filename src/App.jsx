import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ChevronRight } from "lucide-react";

const stepAnim = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 },
  transition: { duration: 0.3 }
};

const validateEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
const validateDni = (v) => /^\d{6,9}$/.test(v);
const expedienteRegex = /^\d{4,8}\/\d{2}$/;

const seedTickets = {
  "A-1042": {
    estado: "En Proceso",
    area: "Junta de Clasificación Docente",
    fechaCreacion: "25/09/2025",
    descripcion: "Consulta sobre estado de titularización"
  }
};

const seedExpedientes = {
  "8180197/25": {
    estado: "En Proceso",
    ubicacionActual: "Contaduría General",
    ultimaActualizacion: "28/09/2025",
    tramite: "Titularización Docente"
  },
  "7250486/25": {
    estado: "Finalizado",
    ubicacionActual: "Archivo",
    ultimaActualizacion: "20/09/2025",
    tramite: "Concurso de Cargos"
  }
};

function generateTicket() {
  const n = Math.floor(1000 + Math.random() * 9000);
  return `A-${n}`;
}

export default function App() {
  const [step, setStep] = useState("welcome");
  const [form, setForm] = useState({ 
    apellido: "", nombre: "", dni: "", email: "", telefono: "", 
    tipoTramite: "", descripcion: "", expediente: "", 
    evidencia: null, numeroTicket: ""
  });
  const [errores, setErrores] = useState({});
  const [ticket, setTicket] = useState(null);
  const [busqueda, setBusqueda] = useState("");
  const [showGreeting, setShowGreeting] = useState(true);
  const [botMessage, setBotMessage] = useState("");
  const [showBotMessage, setShowBotMessage] = useState(false);
  const [expedienteResult, setExpedienteResult] = useState(null);


  const ticketResult = seedTickets[busqueda] || null;
  
  const tiposTramite = [
    { value: "cargos", label: "Cargos" },
    { value: "concursos", label: "Concursos" },
    { value: "titularizacion", label: "Titularización" },
    { value: "otro", label: "Otro" }
  ];

  const opciones = [
    { key: "consulta", label: "Hacer una Consulta" },
    { key: "reclamo", label: "Presentar un Reclamo" },
    { key: "expediente", label: "Ver el Estado de mi Expediente" },
    { key: "ticket", label: "Consultar el Estado de mi Ticket" }
  ];

  const botQuestions = {
    options: "Selecciona una opción y te guiaré paso a paso.",
    consulta: "¡Perfecto! Para hacer una consulta, necesitaré que completes los siguientes datos segun corresponda.",
    reclamo: "Entiendo que quieres presentar un reclamo. Para ello necesitaré que completes los siguientes datos segun corresponda.",
    expediente: "Perfecto! Para consultar tu expediente necesitare que proporciones la siguiente informacion",
    ticket: "Voy a ayudarte a consultar el estado de tu ticket. Necesitaré que proporciones el número de ticket"
  };

  // Mostrar mensaje de bienvenida automáticamente al cargar y mantenerlo fijo
  useEffect(() => {
    if (step === "welcome") {
      setShowGreeting(true); // Se mantiene siempre visible
    } else {
      setShowGreeting(false); // Se oculta en otras pantallas
    }
  }, [step]);

  function validarFormulario(tipo) {
    const e = {};
    
    if (tipo === "consulta" || tipo === "reclamo") {
      if (!form.apellido.trim()) e.apellido = "Apellido es requerido";
      if (!form.nombre.trim()) e.nombre = "Nombre es requerido";
      if (!validateDni(form.dni)) e.dni = "DNI inválido (6-9 dígitos)";
      if (!validateEmail(form.email)) e.email = "Email inválido";
      if (!form.tipoTramite) e.tipoTramite = "Seleccione un tipo de trámite";
      if (form.descripcion.length < 10) e.descripcion = "La descripción debe tener al menos 10 caracteres";
      if (form.expediente && !expedienteRegex.test(form.expediente)) e.expediente = "Formato: 0000000/00";
    }
    
    if (tipo === "expediente") {
      if (!validateDni(form.dni)) e.dni = "DNI inválido (6-9 dígitos)";
      if (!form.expediente.trim()) e.expediente = "Número de expediente es requerido";
      if (!expedienteRegex.test(form.expediente)) e.expediente = "Formato: 0000000/00";
      if (form.email && !validateEmail(form.email)) e.email = "Email inválido";
    }
    
    if (tipo === "ticket") {
      if (!form.numeroTicket.trim()) e.numeroTicket = "Número de ticket es requerido";
      if (!/^A-\d{4}$/.test(form.numeroTicket)) e.numeroTicket = "Formato: A-0000";
    }
    
    setErrores(e);
    return Object.keys(e).length === 0;
  }

  function procesarConsulta() {
    if (validarFormulario("consulta")) {
      const nuevoTicket = generateTicket();
      setTicket(nuevoTicket);
      setStep("confirmacion");
    }
  }

  function procesarReclamo() {
    if (validarFormulario("reclamo")) {
      const nuevoTicket = generateTicket();
      setTicket(nuevoTicket);
      setStep("confirmacion");
    }
  }

  function buscarExpediente() {
    if (validarFormulario("expediente")) {
      const resultado = seedExpedientes[form.expediente];
      setExpedienteResult(resultado);
    }
  }

  function buscarTicket() {
    if (validarFormulario("ticket")) {
      setBusqueda(form.numeroTicket);
    }
  }

  function handleInputChange(field, value) {
    setForm(prev => ({ ...prev, [field]: value }));
    // Limpiar error cuando el usuario empiece a escribir
    if (errores[field]) {
      setErrores(prev => ({ ...prev, [field]: "" }));
    }
  }

  function resetForm() {
    setForm({ 
      apellido: "", nombre: "", dni: "", email: "", telefono: "", 
      tipoTramite: "", descripcion: "", expediente: "", 
      evidencia: null, numeroTicket: ""
    });
    setErrores({});
    setTicket(null);
    setBusqueda("");
    setExpedienteResult(null);
  }

  function handleBotClick() {
    if (step === "welcome") {
      // El cartel ya está siempre visible, solo hacemos una pequeña animación de feedback
      // No cambiamos el estado showGreeting porque está fijo
    } else {
      // En otras pantallas, muestra una pregunta contextual
      const question = botQuestions[step] || "¿Necesitas ayuda con algo específico?";
      setBotMessage(question);
      setShowBotMessage(true);
      setTimeout(() => {
        setShowBotMessage(false);
      }, 5000);
    }
  }

  // Función para mostrar mensaje del bot cuando cambia de pantalla
  function showBotQuestion(newStep) {
    const question = botQuestions[newStep];
    if (question) {
      setBotMessage(question);
      setShowBotMessage(true);
      setTimeout(() => {
        setShowBotMessage(false);
      }, 4000);
    }
  }

  return (
    <div className="min-h-screen text-slate-800 relative"
         style={{
           background: 'linear-gradient(135deg, #e0f2fe 0%, #f1f5f9 50%, #e2e8f0 100%)'
         }}>

      <main className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12 items-center px-8 py-16 min-h-screen overflow-visible">
        {/* BOT IMAGEN INTERACTIVO - Solo en pantalla de bienvenida */}
        {step === "welcome" && (
          <div className="hidden md:flex items-center justify-center relative overflow-visible">
            <div className="relative">
              {/* Burbuja de conversación - Pegada al bot */}
              <AnimatePresence>
                {showGreeting && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.2, x: 30, y: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                    exit={{ opacity: 0, scale: 0.2, x: 30, y: 20 }}
                    className="absolute -left-40 top-8 bg-white px-4 py-3 rounded-2xl shadow-lg border border-gray-100 z-20 w-44"
                    style={{
                      background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
                      borderRadius: '18px 18px 18px 4px'
                    }}
                  >
                    <div className="text-slate-700 text-xs font-medium leading-tight">
                      Hola, ¿En qué puedo ayudarte hoy?
                    </div>
                    
                    {/* Cola de burbuja pegada al bot */}
                    <div className="absolute -right-1 bottom-2 w-0 h-0 border-l-[12px] border-l-white border-t-[6px] border-t-transparent border-b-[6px] border-b-transparent transform rotate-12"></div>
                    
                    {/* Pequeño círculo que conecta con el bot */}
                    <div className="absolute -right-3 bottom-1 w-2 h-2 bg-white rounded-full"></div>
                    <div className="absolute -right-5 bottom-0 w-1 h-1 bg-white rounded-full opacity-60"></div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="relative cursor-pointer" onClick={handleBotClick}>
                {/* Sombra suave para la imagen */}
                <div className="absolute inset-0 bg-gray-300/20 rounded-full blur-2xl transform translate-y-4 scale-90"></div>
                
                {/* Imagen del bot */}
                <motion.img
                  src="./ChatGPT Image 28 sept 2025, 17_34_35.png"
                  alt="Bot de Soporte"
                  className="w-80 h-80 object-contain relative z-10"
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ 
                    opacity: 1, 
                    scale: 1,
                    y: [0, -8, 0]
                  }}
                  transition={{
                    opacity: { duration: 0.5 },
                    scale: { duration: 0.5 },
                    y: { duration: 3, repeat: Infinity, ease: "easeInOut" }
                  }}
                  whileHover={{ 
                    scale: 1.15,
                    transition: { duration: 0.3 }
                  }}
                  whileTap={{
                    scale: 0.95,
                    transition: { duration: 0.1 }
                  }}
                  style={{
                    filter: 'drop-shadow(0 20px 40px rgba(0,0,0,0.15))'
                  }}
                />
              </div>
            </div>
          </div>
        )}

        {/* LÍNEA DIVISORIA - Solo en pantalla de bienvenida */}
        {step === "welcome" && (
          <div className="hidden md:flex items-center justify-center absolute left-1/2 top-0 bottom-0 transform -translate-x-1/2">
            <div className="w-px h-80 bg-gradient-to-b from-transparent via-slate-300/50 to-transparent"></div>
          </div>
        )}

        {/* CONTENT */}
        <div className="flex flex-col gap-8 text-center md:text-left">
          <div className="space-y-6">
            <h1 className="text-5xl md:text-6xl font-normal text-slate-800 leading-tight">
              Centro de Atencion y Soporte
            </h1>

            <p className="text-lg text-slate-600 leading-relaxed max-w-xl mx-auto md:mx-0">
              Aquí podrás gestionar consultas, reclamos y realizar seguimiento de tus expedientes de manera eficiente.
            </p>
          </div>

          <div className="flex justify-center md:justify-start">
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="bg-slate-900 text-white px-8 py-4 rounded-full text-lg font-medium hover:bg-slate-800 transition-colors"
              onClick={() => {
                setStep("options");
                setTimeout(() => showBotQuestion("options"), 1000);
              }}
            >
              Comenzar
            </motion.button>
          </div>
        </div>
      </main>

      {/* SISTEMA DE SOPORTE - APARECE CUANDO SE PRESIONA COMENZAR */}
      <AnimatePresence>
        {step !== "welcome" && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-50 overflow-y-auto"
            style={{
              background: 'linear-gradient(135deg, #e0f2fe 0%, #f1f5f9 50%, #e2e8f0 100%)'
            }}
          >
            <div className="min-h-screen p-8">
              <div className="max-w-4xl mx-auto">
                
                {/* Header del sistema */}
                <div className="text-center mb-8">
                  {step === "options" ? (
                    <h1 className="text-5xl md:text-6xl font-normal text-slate-800 mb-4 leading-tight">¿Qué necesitas hacer hoy?</h1>
                  ) : (
                    <h1 className="text-5xl md:text-6xl font-normal text-slate-800 mb-4 leading-tight">Centro de Atención y Soporte</h1>
                  )}
                  <button 
                    onClick={() => setStep("welcome")}
                    className="text-slate-600 hover:text-slate-800 transition-colors"
                  >
                    Volver al inicio
                  </button>
                </div>

                {step === "options" && (
                  <motion.div {...stepAnim} className="max-w-2xl mx-auto">
                    <div className="flex flex-col gap-4">
                      {opciones.map((opcion) => (
                      <motion.button
                        key={opcion.key}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => {
                          setStep(opcion.key);
                          setTimeout(() => showBotQuestion(opcion.key), 500);
                        }}
                        className="p-6 bg-slate-900 hover:bg-slate-800 rounded-xl shadow-lg border border-slate-700 transition-all text-left group"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-lg font-medium text-white">{opcion.label}</span>
                          <ChevronRight className="w-5 h-5 text-slate-300 group-hover:text-white transition-colors" />
                        </div>
                      </motion.button>
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* FORMULARIO HACER UNA CONSULTA */}
                {step === "consulta" && (
                  <motion.div {...stepAnim} className="bg-white rounded-xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Hacer una Consulta</h2>
                    <p className="text-slate-600 mb-6">Complete sus datos para realizar una consulta</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Apellido *</label>
                        <input
                          type="text"
                          value={form.apellido}
                          onChange={(e) => handleInputChange("apellido", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.apellido ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="Ingrese su apellido"
                        />
                        {errores.apellido && <p className="text-red-500 text-sm mt-1">{errores.apellido}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Nombre *</label>
                        <input
                          type="text"
                          value={form.nombre}
                          onChange={(e) => handleInputChange("nombre", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.nombre ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="Ingrese su nombre"
                        />
                        {errores.nombre && <p className="text-red-500 text-sm mt-1">{errores.nombre}</p>}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">DNI *</label>
                        <input
                          type="text"
                          value={form.dni}
                          onChange={(e) => handleInputChange("dni", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.dni ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="12345678"
                        />
                        {errores.dni && <p className="text-red-500 text-sm mt-1">{errores.dni}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.email ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="ejemplo@correo.com"
                        />
                        {errores.email && <p className="text-red-500 text-sm mt-1">{errores.email}</p>}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Teléfono</label>
                        <input
                          type="tel"
                          value={form.telefono}
                          onChange={(e) => handleInputChange("telefono", e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Opcional"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Trámite *</label>
                        <select
                          value={form.tipoTramite}
                          onChange={(e) => handleInputChange("tipoTramite", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.tipoTramite ? 'border-red-500' : 'border-slate-300'}`}
                        >
                          <option value="">Seleccione...</option>
                          {tiposTramite.map(tipo => (
                            <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                          ))}
                        </select>
                        {errores.tipoTramite && <p className="text-red-500 text-sm mt-1">{errores.tipoTramite}</p>}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Expediente (opcional)</label>
                      <input
                        type="text"
                        value={form.expediente}
                        onChange={(e) => handleInputChange("expediente", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.expediente ? 'border-red-500' : 'border-slate-300'}`}
                        placeholder="8180197/25"
                      />
                      {errores.expediente && <p className="text-red-500 text-sm mt-1">{errores.expediente}</p>}
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Descripción de la consulta *</label>
                      <textarea
                        value={form.descripcion}
                        onChange={(e) => handleInputChange("descripcion", e.target.value)}
                        rows={4}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.descripcion ? 'border-red-500' : 'border-slate-300'}`}
                        placeholder="Ejemplo: Deseo saber si salió el decreto de mi titularización..."
                      />
                      {errores.descripcion && <p className="text-red-500 text-sm mt-1">{errores.descripcion}</p>}
                    </div>

                    <div className="flex gap-4">
                      <button 
                        onClick={() => setStep("options")}
                        className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        ← Volver
                      </button>
                      <button 
                        onClick={procesarConsulta}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Enviar Consulta
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* FORMULARIO PRESENTAR UN RECLAMO */}
                {step === "reclamo" && (
                  <motion.div {...stepAnim} className="bg-white rounded-xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Presentar un Reclamo</h2>
                    <p className="text-slate-600 mb-6">Complete el formulario para presentar un reclamo</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Apellido *</label>
                        <input
                          type="text"
                          value={form.apellido}
                          onChange={(e) => handleInputChange("apellido", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.apellido ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="Ingrese su apellido"
                        />
                        {errores.apellido && <p className="text-red-500 text-sm mt-1">{errores.apellido}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Nombre *</label>
                        <input
                          type="text"
                          value={form.nombre}
                          onChange={(e) => handleInputChange("nombre", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.nombre ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="Ingrese su nombre"
                        />
                        {errores.nombre && <p className="text-red-500 text-sm mt-1">{errores.nombre}</p>}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">DNI *</label>
                        <input
                          type="text"
                          value={form.dni}
                          onChange={(e) => handleInputChange("dni", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.dni ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="12345678"
                        />
                        {errores.dni && <p className="text-red-500 text-sm mt-1">{errores.dni}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
                        <input
                          type="email"
                          value={form.email}
                          onChange={(e) => handleInputChange("email", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.email ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="ejemplo@correo.com"
                        />
                        {errores.email && <p className="text-red-500 text-sm mt-1">{errores.email}</p>}
                      </div>
                    </div>

                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Teléfono</label>
                        <input
                          type="tel"
                          value={form.telefono}
                          onChange={(e) => handleInputChange("telefono", e.target.value)}
                          className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                          placeholder="Opcional"
                        />
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Tipo de Trámite Afectado *</label>
                        <select
                          value={form.tipoTramite}
                          onChange={(e) => handleInputChange("tipoTramite", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.tipoTramite ? 'border-red-500' : 'border-slate-300'}`}
                        >
                          <option value="">Seleccione...</option>
                          {tiposTramite.map(tipo => (
                            <option key={tipo.value} value={tipo.value}>{tipo.label}</option>
                          ))}
                        </select>
                        {errores.tipoTramite && <p className="text-red-500 text-sm mt-1">{errores.tipoTramite}</p>}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Expediente (si existe)</label>
                      <input
                        type="text"
                        value={form.expediente}
                        onChange={(e) => handleInputChange("expediente", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.expediente ? 'border-red-500' : 'border-slate-300'}`}
                        placeholder="8180197/25"
                      />
                      {errores.expediente && <p className="text-red-500 text-sm mt-1">{errores.expediente}</p>}
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Descripción del reclamo *</label>
                      <textarea
                        value={form.descripcion}
                        onChange={(e) => handleInputChange("descripcion", e.target.value)}
                        rows={4}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.descripcion ? 'border-red-500' : 'border-slate-300'}`}
                        placeholder="Ejemplo: La junta no tomó mi inscripción, pero tengo el comprobante..."
                      />
                      {errores.descripcion && <p className="text-red-500 text-sm mt-1">{errores.descripcion}</p>}
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Adjuntar evidencia (opcional)</label>
                      <input
                        type="file"
                        onChange={(e) => handleInputChange("evidencia", e.target.files[0])}
                        className="w-full px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        accept=".pdf,.jpg,.jpeg,.png"
                      />
                      <p className="text-sm text-slate-500 mt-1">Formatos permitidos: PDF, JPG, PNG</p>
                    </div>

                    <div className="flex gap-4">
                      <button 
                        onClick={() => setStep("options")}
                        className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        ← Volver
                      </button>
                      <button 
                        onClick={procesarReclamo}
                        className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
                      >
                        Presentar Reclamo
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* FORMULARIO VER ESTADO DE EXPEDIENTE */}
                {step === "expediente" && (
                  <motion.div {...stepAnim} className="bg-white rounded-xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Ver el Estado de mi Expediente</h2>
                    <p className="text-slate-600 mb-6">Ingrese sus datos para consultar el estado de su expediente</p>
                    
                    <div className="grid md:grid-cols-2 gap-4 mb-6">
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">DNI *</label>
                        <input
                          type="text"
                          value={form.dni}
                          onChange={(e) => handleInputChange("dni", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.dni ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="12345678"
                        />
                        {errores.dni && <p className="text-red-500 text-sm mt-1">{errores.dni}</p>}
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-slate-700 mb-2">Número de Expediente *</label>
                        <input
                          type="text"
                          value={form.expediente}
                          onChange={(e) => handleInputChange("expediente", e.target.value)}
                          className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.expediente ? 'border-red-500' : 'border-slate-300'}`}
                          placeholder="8180197/25"
                        />
                        {errores.expediente && <p className="text-red-500 text-sm mt-1">{errores.expediente}</p>}
                      </div>
                    </div>

                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Email (opcional)</label>
                      <input
                        type="email"
                        value={form.email}
                        onChange={(e) => handleInputChange("email", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.email ? 'border-red-500' : 'border-slate-300'}`}
                        placeholder="Para recibir notificaciones"
                      />
                      {errores.email && <p className="text-red-500 text-sm mt-1">{errores.email}</p>}
                    </div>

                    {expedienteResult && (
                      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h3 className="font-semibold text-blue-800 mb-2">Estado del Expediente {form.expediente}</h3>
                        <div className="space-y-2 text-sm">
                          <p><strong>Estado:</strong> <span className={`px-2 py-1 rounded-full text-xs ${expedienteResult.estado === 'Finalizado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{expedienteResult.estado}</span></p>
                          <p><strong>Ubicación actual:</strong> {expedienteResult.ubicacionActual}</p>
                          <p><strong>Última actualización:</strong> {expedienteResult.ultimaActualizacion}</p>
                          <p><strong>Trámite:</strong> {expedienteResult.tramite}</p>
                        </div>
                      </div>
                    )}

                    {expedienteResult === null && form.expediente && busqueda && (
                      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-800">No se encontró el expediente {form.expediente}. Verifique el número ingresado.</p>
                      </div>
                    )}

                    <div className="flex gap-4">
                      <button 
                        onClick={() => setStep("options")}
                        className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        ← Volver
                      </button>
                      <button 
                        onClick={buscarExpediente}
                        className="px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                      >
                        Consultar Estado
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* FORMULARIO CONSULTAR ESTADO DE TICKET */}
                {step === "ticket" && (
                  <motion.div {...stepAnim} className="bg-white rounded-xl shadow-lg p-8">
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Consultar el Estado de mi Ticket</h2>
                    <p className="text-slate-600 mb-6">Ingrese el número de su ticket para consultar su estado</p>
                    
                    <div className="mb-6">
                      <label className="block text-sm font-medium text-slate-700 mb-2">Número de Ticket *</label>
                      <input
                        type="text"
                        value={form.numeroTicket}
                        onChange={(e) => handleInputChange("numeroTicket", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${errores.numeroTicket ? 'border-red-500' : 'border-slate-300'}`}
                        placeholder="A-1042"
                      />
                      {errores.numeroTicket && <p className="text-red-500 text-sm mt-1">{errores.numeroTicket}</p>}
                    </div>

                    {ticketResult && busqueda === form.numeroTicket && (
                      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                        <h3 className="font-semibold text-blue-800 mb-2">Estado del Ticket {form.numeroTicket}</h3>
                        <div className="space-y-2 text-sm">
                          <p><strong>Estado:</strong> <span className={`px-2 py-1 rounded-full text-xs ${ticketResult.estado === 'Finalizado' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>{ticketResult.estado}</span></p>
                          <p><strong>Área:</strong> {ticketResult.area}</p>
                          <p><strong>Fecha de creación:</strong> {ticketResult.fechaCreacion}</p>
                          <p><strong>Descripción:</strong> {ticketResult.descripcion}</p>
                        </div>
                      </div>
                    )}

                    {!ticketResult && busqueda === form.numeroTicket && form.numeroTicket && (
                      <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                        <p className="text-red-800">No se encontró el ticket {form.numeroTicket}. Verifique el número ingresado.</p>
                      </div>
                    )}

                    <div className="flex gap-4">
                      <button 
                        onClick={() => setStep("options")}
                        className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        ← Volver
                      </button>
                      <button 
                        onClick={buscarTicket}
                        className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                      >
                        Consultar Ticket
                      </button>
                    </div>
                  </motion.div>
                )}

                {/* PANTALLA DE CONFIRMACIÓN */}
                {step === "confirmacion" && ticket && (
                  <motion.div {...stepAnim} className="bg-white rounded-xl shadow-lg p-8 text-center">
                    <div className="mb-6">
                      <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                        </svg>
                      </div>
                      <h2 className="text-2xl font-bold text-slate-800 mb-2">¡Solicitud Enviada!</h2>
                      <p className="text-slate-600 mb-4">Su solicitud ha sido registrada exitosamente</p>
                      
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                        <p className="text-sm text-slate-600 mb-2">Número de ticket generado:</p>
                        <p className="text-2xl font-bold text-blue-600">{ticket}</p>
                        <p className="text-sm text-slate-500 mt-2">Guarde este número para consultar el estado de su solicitud</p>
                      </div>
                    </div>

                    <div className="flex gap-4 justify-center">
                      <button 
                        onClick={() => {
                          resetForm();
                          setStep("options");
                        }}
                        className="px-6 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Nueva Solicitud
                      </button>
                      <button 
                        onClick={() => {
                          resetForm();
                          setStep("welcome");
                        }}
                        className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                      >
                        Volver al Inicio
                      </button>
                    </div>
                  </motion.div>
                )}

              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BOT FLOTANTE - Aparece en todas las pantallas del sistema */}
      <AnimatePresence>
        {step !== "welcome" && (
          <motion.div
            initial={{ opacity: 0, scale: 0, x: 100 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            exit={{ opacity: 0, scale: 0, x: 100 }}
            className="fixed bottom-6 right-6 z-50"
          >
            <div className="relative">
              {/* Nube de conversación del bot flotante */}
              <AnimatePresence>
                {showBotMessage && (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.8, x: 20 }}
                    animate={{ opacity: 1, scale: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.8, x: 20 }}
                    className="absolute -top-20 -left-64 w-60 bg-white px-4 py-3 rounded-2xl shadow-lg border border-gray-200 z-20"
                  >
                    <div className="text-slate-800 text-sm leading-relaxed">{botMessage}</div>
                    {/* Flecha de la burbuja */}
                    <div className="absolute -bottom-2 right-8 w-4 h-4 bg-white border-r border-b border-gray-200 rotate-45"></div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Bot flotante clickeable */}
              <motion.div
                className="relative cursor-pointer"
                onClick={handleBotClick}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
              >
                {/* Sombra suave */}
                <div className="absolute inset-0 bg-blue-300/30 rounded-full blur-xl transform translate-y-2 scale-90"></div>

                {/* Imagen del bot flotante */}
                <motion.img
                  src="./ChatGPT Image 28 sept 2025, 17_34_35.png"
                  alt="Bot de Soporte"
                  className="w-20 h-20 object-contain relative z-10 bg-white rounded-full p-2 shadow-lg border border-gray-200"
                  animate={{ 
                    y: [0, -4, 0]
                  }}
                  transition={{
                    y: { duration: 2, repeat: Infinity, ease: "easeInOut" }
                  }}
                  style={{
                    filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.1))'
                  }}
                />

                {/* Indicador de que el bot está activo */}
                <motion.div
                  className="absolute -top-1 -right-1 w-6 h-6 bg-green-500 rounded-full border-2 border-white flex items-center justify-center"
                  animate={{
                    scale: [1, 1.2, 1],
                    opacity: [1, 0.8, 1]
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: "easeInOut"
                  }}
                >
                  <motion.div
                    className="w-3 h-3 bg-white rounded-full"
                    animate={{
                      scale: [0.8, 1, 0.8]
                    }}
                    transition={{
                      duration: 1.5,
                      repeat: Infinity,
                      ease: "easeInOut"
                    }}
                  />
                </motion.div>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
