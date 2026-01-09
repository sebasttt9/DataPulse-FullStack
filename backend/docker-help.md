# 🐳 Guía Rápida de Docker

## Comandos Esenciales

### Iniciar el proyecto
```bash
docker-compose up -d
```

### Ver logs
```bash
# Todos los servicios
docker-compose logs -f

# Solo backend
docker-compose logs -f backend

# Solo MongoDB
docker-compose logs -f mongodb
```

### Detener el proyecto
```bash
docker-compose down
```

### Reconstruir después de cambios
```bash
docker-compose up -d --build
```

## Verificar que todo funciona

1. **Health check del backend:**
```bash
curl http://localhost:3005/api/health
```

2. **Verificar contenedores:**
```bash
docker-compose ps
```

3. **Probar registro de usuario:**
```bash
curl -X POST http://localhost:3005/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@ejemplo.com",
    "password": "password123",
    "name": "Usuario Test"
  }'
```

## Acceder a los contenedores

### Backend
```bash
docker-compose exec backend sh
```

### MongoDB
```bash
# Acceder a MongoDB shell
docker-compose exec mongodb mongosh datapulse

# Comandos útiles en MongoDB:
# show collections
# db.users.find()
# db.datasets.find()
```

## Limpiar todo

⚠️ **ADVERTENCIA:** Esto eliminará todos los datos

```bash
# Detener y eliminar contenedores y volúmenes
docker-compose down -v

# Limpiar imágenes no usadas
docker system prune -a
```

## Solución de problemas

### El backend no inicia
```bash
# Ver logs detallados
docker-compose logs backend

# Verificar que MongoDB esté listo
docker-compose ps mongodb
```

### MongoDB no responde
```bash
# Reiniciar MongoDB
docker-compose restart mongodb

# Ver logs
docker-compose logs mongodb
```

### Puerto ya en uso
```bash
# Cambiar el puerto en docker-compose.yml
# O detener el proceso que usa el puerto
```

### Reconstruir desde cero
```bash
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

