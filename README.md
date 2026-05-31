# 🎮 casmo

> Juegos para pasar el rato — álbum de cartas retro con modo claro/oscuro y panel admin.

🌐 **[Ver en GitHub Pages](https://jhormancastella.github.io/casmo/)**

---

## 📁 Estructura

```
casmo/
├── index.html          # Página principal
├── admin.html          # Panel de administración
├── css/
│   ├── style.css       # Estilos principales (retro + dark/light)
│   └── admin.css       # Estilos panel admin
├── js/
│   ├── firebase-config.js
│   ├── app.js          # Lógica pública: cartas, modal, paginación, tema
│   └── admin.js        # CRUD de juegos
└── img/                # Logo, favicon, sprites
```

---

## 🗺️ Arquitectura general

```mermaid
graph TD
    A[Usuario] -->|Visita| B[index.html]
    A -->|Admin 🔐| C[Modal Login]
    C -->|Auth OK| D[admin.html]

    B --> E[app.js]
    E --> F[Firebase Firestore]
    F -->|Juegos en tiempo real| E
    E --> G[Grid de cartas retro]
    G -->|Click| H[Modal detalle]
    H -->|Jugar| I[URL del juego]

    D --> J[admin.js]
    J --> F
    J -->|Agregar / Editar / Eliminar| F
```

---

## 🔄 Flujo de datos

```mermaid
sequenceDiagram
    participant U as Usuario
    participant App as app.js
    participant DB as Firestore

    U->>App: Abre la página
    App->>DB: onSnapshot (tiempo real)
    DB-->>App: Lista de juegos
    App-->>U: Renderiza cartas retro

    U->>App: Filtra / cambia página
    App-->>U: Actualiza grid (paginación)

    U->>App: Click en carta
    App-->>U: Abre modal con detalle
    U->>App: "Jugar Ahora"
    App-->>U: Redirige al juego
```

---

## 🧩 Componentes principales

```mermaid
graph LR
    subgraph Frontend
        A[Header + Logo animado]
        B[Filtros: Todos / Móvil / Escritorio]
        C[Grid de cartas retro]
        D[Paginación]
        E[Modal detalle juego]
        F[Modal login admin]
        G[Toggle claro / oscuro]
    end

    subgraph Admin
        H[Formulario agregar/editar]
        I[Lista de juegos registrados]
        J[Cerrar sesión]
    end

    subgraph Backend
        K[(Firestore DB)]
        L[Firebase Auth]
    end

    C --> E
    F --> L
    L --> Admin
    Admin --> K
    K --> C
```

---

## 🎨 Sistema de temas

```mermaid
flowchart LR
    T[btn-theme click] --> S{localStorage}
    S -->|dark| D[data-theme vacío\nFondo oscuro púrpura\nDorado como acento]
    S -->|light| L[data-theme=light\nFondo crema/sepia\nMarrón como acento]
    D & L --> CSS[Variables CSS\n--bg-primary\n--accent\n--border-gold]
```

---

## ▶️ Correr localmente

Con VS Code — instala la extensión **Live Server**, click derecho en `index.html` → *Open with Live Server*.

Con Python:
```bash
python -m http.server 8000
```

> Firebase Auth requiere `http://localhost`, no `file://`.

---

## ♿ Accesibilidad

- Navegación por teclado (Tab / Enter / Escape)
- ARIA labels en elementos interactivos
- `prefers-reduced-motion` respetado
- Focus visible en todos los controles

---

## 📄 Licencia

MIT © 2026 casmo — Hecho con ❤️ para pasar el rato
