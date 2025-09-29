#!/bin/bash

echo "=== INICIANDO PROCESO DE SUBIDA A GITHUB ==="
cd /home/manuel/Escritorio/centro_atencion_soporte

echo "Verificando archivos..."
ls -la

echo "Configurando git..."
git config --global user.name "Carlos Manuel Ponce"
git config --global user.email "carlos-manuel-ponce@users.noreply.github.com"

echo "Inicializando repositorio..."
git init

echo "Agregando archivos..."
git add .

echo "Haciendo commit..."
git commit -m "Centro de Atención y Soporte - Sistema completo

✅ FUNCIONALIDADES:
• Sistema de consultas y reclamos
• Bot interactivo con animaciones  
• Búsqueda de expedientes y tickets
• Validaciones en tiempo real
• Diseño 100% responsive

🛠️ TECNOLOGÍAS:
• React 18 + Hooks
• Framer Motion
• Tailwind CSS
• Lucide React Icons
• Vite

📱 RESPONSIVE:
• Layout adaptado para móvil
• Formularios responsive
• Bot flotante optimizado"

echo "Configurando remoto..."
git remote remove origin 2>/dev/null || true
git remote add origin https://github.com/carlos-manuel-ponce/Centro-de-Atencion-y-Soporte.git

echo "Configurando rama..."
git branch -M main

echo "Subiendo a GitHub..."
git push -u origin main --force

echo "=== PROCESO COMPLETADO ==="
git log --oneline -3
git remote -v
