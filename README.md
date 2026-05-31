# 🎮 casmo

> **Juegos para pasar el rato**

Proyecto web modular para mostrar tu colección de juegos web con diseño tipo álbum de cartas, modal interactivo y panel de administración con Firebase.

---

## 📁 Estructura del Proyecto

```
casmo/
├── index.html              # Página principal (pública)
├── admin.html              # Panel de administración (privado)
├── robots.txt              # Configuración SEO
├── sitemap.xml             # Mapa del sitio para Google
├── README.md               # Este archivo
│
├── css/
│   ├── style.css           # Estilos principales (gaming/álbum)
│   └── admin.css           # Estilos panel admin
│
├── js/
│   ├── firebase-config.js  # ⚠️ CONFIGURAR CON TUS DATOS
│   ├── app.js              # Lógica pública: carga juegos + modal
│   └── admin.js            # Lógica admin: auth + CRUD
│
└── img/                    # Para logo, favicon, previews y otras imagenes
```

---

## 🔥 Configuración de Firebase (PASO A PASO)

### 1️⃣ Console Firebase
```
1. Ve a https://console.firebase.google.com
2. Crea un nuevo proyecto → "casmo" (o usa el existente)
3. En el Dashboard, haz clic en el ícono </> (Web)
4. Registra la app con el nombre "casmo"
5. ✅ NO es necesario configurar Firebase Hosting ahora
6. Copia el objeto `firebaseConfig` que te muestra
```

### 2️⃣ Actualizar `js/firebase-config.js`
El archivo ya incluye tu configuración, pero debes:

```javascript
// Línea 24: Reemplaza con el UID REAL de tu usuario admin
export const ADMIN_UID = "PEGA_AQUI_EL_UID_DEL_ADMIN";
```

**¿Cómo obtener tu UID?**
```
Firebase Console → Authentication → Users
→ Crea un usuario o selecciona uno existente
→ Copia el valor de "User UID" (ej: "abc123xyz...")
→ Pégalo en ADMIN_UID
```

### 3️⃣ Habilitar Authentication
```
Firebase Console → Authentication → Sign-in method
→ Habilita "Email/Password"
→ Guarda
```

### 4️⃣ Crear usuario Admin
```
Authentication → Users → Add user
→ Email: admin@casmo.com (o el que prefieras)
→ Contraseña: [una segura]
→ Copia el UID generado y pégalo en firebase-config.js
```

### 5️⃣ Configurar Firestore Database
```
Firebase Console → Firestore Database → Create database
→ Elige ubicación (ej: nam5 - us-central)
→ Inicia en "modo de prueba" (para desarrollo)
```

### 6️⃣ Reglas de Seguridad (Firestore Rules)
Ve a **Firestore → Rules** y reemplaza con:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /games/{gameId} {
      // Lectura: pública para todos
      allow read: if true;
      
      // Escritura: solo usuario admin autenticado
      allow write: if request.auth != null && 
                   request.auth.uid == "PEGA_AQUI_EL_UID_REAL";
    }
  }
}
```

> ⚠️ **Importante**: Reemplaza `"PEGA_AQUI_EL_UID_REAL"` con el UID real de tu admin.

---

## 🚀 Ejecución Local

### Opción A: VS Code Live Server (Recomendado)
```
1. Instala la extensión "Live Server" en VS Code
2. Abre la carpeta `casmo` en VS Code
3. Click derecho en `index.html` → "Open with Live Server"
4. Accede a http://127.0.0.1:5500
```

### Opción B: Python HTTP Server
```bash
cd C:\Users\Admin\Desktop\casmo
python -m http.server 8000
# Accede a http://localhost:8000
```

### Opción C: Node.js http-server
```bash
npm install -g http-server
cd C:\Users\Admin\Desktop\casmo
http-server -p 8000
```

> ⚠️ **Nota**: Firebase Auth requiere que la app se ejecute en `http://localhost` o `https://`. No funcionará con `file://`.

---

## 🎮 Uso del Panel Admin

1. Ve a `http://localhost:8000/admin.html`
2. Inicia sesión con el usuario que creaste en Firebase
3. **Agregar juego**:
   - Título (obligatorio)
   - Descripción (máx 300 caracteres)
   - URL de imagen (HTTPS, recomendado 800x500px)
   - URL del juego (HTTPS, enlace directo)
   - Plataformas: marca Móvil y/o Escritorio
4. **Editar**: Haz clic en ✏️ junto a un juego
5. **Eliminar**: Haz clic en 🗑️ (con confirmación)

---

## 🎨 Personalización Rápida

### Cambiar colores principales (`css/style.css`)
```css
:root {
  --accent: #7b61ff;        /* Morado principal */
  --success: #00d4aa;       /* Verde secundario */
  --danger: #ff4757;        /* Rojo para errores */
  --bg-primary: #0a0a12;    /* Fondo oscuro */
}
```

### Cambiar fuente gaming
```html
<!-- En <head> de index.html y admin.html -->
<link href="https://fonts.googleapis.com/css2?family=Press+Start+2P&display=swap" rel="stylesheet">
```
```css
/* En css/style.css */
.logo {
  font-family: 'Press Start 2P', cursive;
  font-size: 1.4rem;
}
```

### Modificar animaciones
Busca `@keyframes` en `style.css` para ajustar:
- `fadeInUp`: entrada de cartas
- `modalSlide`: apertura del modal
- `pulse`: estado de carga

---

## 📱 Responsive Design

El proyecto usa **mobile-first** con breakpoints:
- `< 768px`: Grid de 1 columna, ajustes en modal y formularios
- `≥ 768px`: Grid responsive (auto-fill), layout completo

---

## ♿ Accesibilidad

- ✅ Navegación por teclado (tab, enter, escape)
- ✅ ARIA labels en elementos interactivos
- ✅ Contrastes de color WCAG AA
- ✅ `prefers-reduced-motion` respetado
- ✅ Focus visible personalizado

---

## 🔐 Seguridad

1. **ADMIN_UID en frontend**: Es visible, pero las reglas de Firestore son la protección real
2. **Nunca commits con credenciales**: Usa variables de entorno en producción
3. **HTTPS obligatorio**: Para imágenes y URLs de juegos
4. **Validación en frontend + backend**: Firestore Rules son tu última línea de defensa

---

## 🌐 SEO Implementado

- ✅ Meta tags: title, description, keywords
- ✅ Open Graph para redes sociales
- ✅ Twitter Cards
- ✅ JSON-LD Structured Data (Schema.org)
- ✅ robots.txt configurado
- ✅ sitemap.xml básico
- ✅ URLs semánticas y accesibles

---

## 🛠️ Troubleshooting

| Problema | Solución |
|----------|----------|
| ❌ "Error cargando juegos" | Verifica que `firebase-config.js` tenga datos reales y reglas de Firestore permitan lectura |
| ❌ Login no funciona | Confirma que el usuario existe en Firebase Auth y que el UID coincide con `ADMIN_UID` |
| ❌ Modal no cierra con Escape | Verifica que el navegador soporte `<dialog>` (Chrome 98+, Firefox 109+) |
| ❌ Imágenes no cargan | Usa URLs HTTPS válidas; revisa CORS si la imagen está en otro dominio |
| ❌ Estilo no aplica | Asegúrate de servir con servidor HTTP, no con `file://` |

---

## 📦 Despliegue (Opcional)

### Firebase Hosting
```bash
# Instalar Firebase CLI
npm install -g firebase-tools

# Login
firebase login

# Inicializar (en carpeta casmo)
firebase init hosting
# → Selecciona "Use an existing project"
# → Public directory: . (punto)
# → Configure as single-page app: No
# → Overwrite index.html: No

# Deploy
firebase deploy
```

### Vercel / Netlify
1. Conecta tu repo de GitHub
2. Configura el build command: `echo "No build needed"`
3. Publish directory: `.` (raíz)
4. ¡Listo!

---

## 🤝 Contribuir

1. Fork el proyecto
2. Crea una rama: `git checkout -b feature/nueva-funcion`
3. Commit: `git commit -m '✨ Agrega nueva funcionalidad'`
4. Push: `git push origin feature/nueva-funcion`
5. Abre un Pull Request

---

## 📄 Licencia

MIT © 2026 casmo

> Hecho con ❤️ para pasar el rato 🎮
