# Sistema de Turnos - Vite + React + Tailwind

Sistema de gestión de turnos migrado de Next.js + TypeScript a Vite + React + Tailwind CSS (sin TypeScript).

## Características

- ✅ **Autenticación**: Sistema de login con credenciales demo
- ✅ **Dashboard**: Panel principal con estadísticas y acciones rápidas
- ✅ **Gestión de Clientes**: CRUD completo para administrar clientes
- ✅ **Gestión de Turnos**: CRUD completo para programar y gestionar citas
- ✅ **UI Moderna**: Componentes UI basados en shadcn/ui migrados a JSX
- ✅ **Responsive**: Diseño adaptable a diferentes dispositivos
- ✅ **Persistencia Local**: Datos guardados en localStorage

## Tecnologías

- **Vite**: Build tool y dev server
- **React 18**: Framework de UI
- **React Router**: Navegación entre páginas
- **Tailwind CSS**: Framework de estilos
- **Radix UI**: Componentes primitivos accesibles
- **Lucide React**: Iconos

## Instalación

1. Instalar dependencias:
```bash
npm install
```

2. Ejecutar en modo desarrollo:
```bash
npm run dev
```

3. Construir para producción:
```bash
npm run build
```

## Credenciales de Demo

- **Email**: admin@turnos.com
- **Contraseña**: admin123

## Estructura del Proyecto

```
src/
├── components/ui/     # Componentes UI reutilizables
├── contexts/          # Contextos de React (Auth, Clients, Appointments)
├── lib/              # Utilidades (cn function)
├── pages/            # Páginas/rutas de la aplicación
├── App.jsx           # Componente principal con routing
├── main.jsx          # Punto de entrada
└── index.css         # Estilos globales con Tailwind
```

## Scripts Disponibles

- `npm run dev` - Ejecutar en modo desarrollo
- `npm run build` - Construir para producción
- `npm run preview` - Vista previa de la build
- `npm run lint` - Ejecutar ESLint

## Migración Realizada

### Cambios Principales:

1. **Framework**: Next.js → Vite
2. **Lenguaje**: TypeScript → JavaScript
3. **Routing**: Next.js Router → React Router
4. **Build System**: Next.js → Vite
5. **Estructura**: App Router → React Router con páginas

### Componentes Migrados:

- ✅ Todos los componentes UI convertidos de TSX a JSX
- ✅ Contextos migrados sin TypeScript
- ✅ Páginas convertidas con React Router
- ✅ Estilos Tailwind mantenidos
- ✅ Funcionalidad completa preservada

## Funcionalidades

### Dashboard
- Vista general del sistema
- Estadísticas de clientes y turnos
- Acciones rápidas
- Próximos turnos del día

### Clientes
- Listar todos los clientes
- Agregar nuevo cliente
- Editar información de cliente
- Eliminar cliente

### Turnos/Citas
- Agenda completa de turnos
- Programar nuevo turno
- Editar turnos existentes
- Cancelar/eliminar turnos
- Estados: Programado, Completado, Cancelado
