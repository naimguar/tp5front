
FROM node:18-alpine AS build

# Instalar dependencias del sistema si son necesarias
RUN apk add --no-cache git

WORKDIR /app

# Copiar archivos de dependencias primero para aprovechar el cache de Docker
COPY package.json package-lock.json ./

# Instalar dependencias
RUN npm ci --verbose

# Copiar el resto del código
COPY . .

# Crear el build
RUN npm run build

# Verificar que el build se creó correctamente
RUN ls -la /app/dist

FROM nginx:alpine

# Copiar los archivos del build
COPY --from=build /app/dist /usr/share/nginx/html

# Copiar configuración de nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

# Exponer puerto
EXPOSE 80

# Iniciar nginx
CMD ["nginx", "-g", "daemon off;"]