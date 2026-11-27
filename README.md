# Educación Digital

**Recursos que incluyen, aprendizajes que transforman.**

Plataforma web accesible (WCAG AA) desarrollada con **React + Vite + Tailwind CSS** para el proyecto académico de emprendimiento de la carrera **Técnico en Educación Diferencial**, incluyendo un **Panel de Gestión (Dashboard)** sincronizado en tiempo real con la página pública de Reservas.

---

## Cómo ejecutar el proyecto en Visual Studio Code y Windows

### Requisitos previos
- **Node.js (versión 18 o superior):** https://nodejs.org/
- **Visual Studio Code:** https://code.visualstudio.com/

### Opción 1: Ejecutar `iniciar_web.bat` (Windows / Visual Studio Code)
1. Abre la carpeta del proyecto en **Visual Studio Code** (`Archivo > Abrir carpeta...`).
2. Abre la terminal integrada (**`Ctrl + ñ`** o menú `Terminal > Nueva terminal`) y ejecuta:
   ```cmd
   .\iniciar_web.bat
   ```
   *(También puedes hacer doble clic directamente en `iniciar_web.bat` desde el Explorador de Windows).*
3. El script verificará Node.js, instalará automáticamente `node_modules` si faltan, abrirá **`http://localhost:5173`** en tu navegador y mantendrá el servidor en ejecución.

### Opción 2: Tarea integrada de Visual Studio Code
1. Si es la primera vez, instala las dependencias con `npm install`.
2. Ve al menú superior de VS Code:
   **`Terminal > Run Task > Iniciar Educación Digital`**
3. Se abrirá automáticamente **`http://localhost:5173`**.

### Comandos útiles
- `npx vite --port 5173 --open` — Inicia el servidor local en `http://localhost:5173` y abre el navegador.
- `npm run build` — Genera la compilación optimizada para producción en la carpeta `dist/`.
- `npm run preview` — Previsualiza localmente la versión compilada.

---

## Acceso al Panel de Gestión (Dashboard)

Puedes ingresar desde el enlace **Panel de Gestión** en la barra de navegación superior o en el pie de página (`/#gestion`).

### Configuración segura de credenciales (`.env`)
Las credenciales de administración nunca se muestran en la interfaz pública ni en el código fuente. Para definir tus propias credenciales locales o en producción:

1. Copia el archivo `.env.example` como `.env` en la raíz del proyecto (este archivo está ignorado por Git).
2. Define tus credenciales de acceso:
   ```env
   VITE_ADMIN_EMAIL="tu-correo@dominio.cl"
   VITE_ADMIN_PASSWORD="tu-clave-segura"
   ```
3. Reinicia el servidor local tras modificar `.env`.

### Módulos incluidos en el Panel de Gestión
1. **Resumen General:** métricas del mes actual (Total, Pendientes, Confirmadas, Canceladas), lista de próximas citas con acciones rápidas de Confirmar/Cancelar, botón para crear reservas manuales y exportación a CSV.
2. **Agenda Mensual:** calendario interactivo por mes con indicadores diarios por estado y panel de bloques horarios (libres y reservados) con acciones directas.
3. **Gestión de Reservas:** búsqueda por nombre/correo/teléfono, filtros por estado y mes, confirmación con aviso pre-redactado para WhatsApp/Correo, cancelación con motivo opcional que libera el horario automáticamente y ficha de notas internas + enlace Google Meet.
4. **Directorio de Contactos:** lista deduplicada automáticamente a partir de reservas reales, con buscador instantáneo, botones de Copiar teléfono / WhatsApp / Correo e historial de citas.
5. **Configuración de Agenda:** activación de días (lunes a domingo), hora de inicio/término, duración de bloques, bloqueo de fechas específicas (feriados) y enlace opcional de Google Calendar.

---

## Inicio limpio, persistencia local y exportación a CSV

- **Inicio completamente vacío:** la plataforma inicia con **0 reservas y 0 contactos** (sin datos ficticios precargados). Al abrir la aplicación, se limpian automáticamente las claves antiguas de caché local y se utiliza un almacenamiento limpio (`educacion_digital_db_v2`) en `localStorage`.
- **Sincronización en tiempo real:** cuando alguien agenda una orientación desde la página pública **Reservas**, aparece de inmediato como **Pendiente** en el Dashboard, se crea su contacto en el **Directorio de Contactos** y el bloque horario queda **Ocupado**. Si la organizadora **cancela** la cita desde el Dashboard, el horario se libera automáticamente.
- **Exportación a CSV compatible con Excel:** los botones **Exportar CSV** generan un archivo `.csv` con codificación **UTF-8 con BOM**, preservando tildes y la letra `ñ` en Microsoft Excel y Google Sheets.

---

## SEO, indexación en Google y publicación (Vercel)

- `index.html` incluye metadatos completos en español (`<title>Educación Digital | Plataforma de Recursos Educativos</title>`, Open Graph, Twitter Card, Schema.org JSON-LD y favicon SVG en `public/favicon.svg`).
- `public/robots.txt` y `public/sitemap.xml` están listos para buscadores: antes de publicar, reemplaza `https://TU-DOMINIO-PUBLICO.cl` por tu dominio definitivo.
- `vercel.json` configura la redirección SPA hacia `/index.html` para evitar errores 404 al publicar en Vercel.

---

## Cómo conectar tu agenda real de Google Calendar (opcional)

Si deseas usar tu **Agenda de citas de Google Calendar**, puedes configurarlo de dos formas:
1. Desde **Panel de Gestión > Configuración de Agenda**, pegando tu enlace (`https://calendar.google.com/calendar/appointments/schedules/...`).
2. En el código fuente (`src/pages/ReservasPage.tsx`), asignando el enlace en la constante `GOOGLE_CALENDAR_EMBED_URL`.
