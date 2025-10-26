# Bot de Discord - Tracking de Canales de Voz

## Descripción
Bot de Discord que monitorea y registra la entrada y salida de usuarios en canales de voz específicos. Los logs se envían a un canal de texto configurado con información detallada incluyendo timestamp en CLT y duración de permanencia.

## Características
- Tracking de entrada y salida de usuarios en canales de voz seleccionados
- Comandos administrativos para configuración
- Logs formateados con zona horaria CLT (Chile)
- Cálculo automático de duración de permanencia
- Almacenamiento en memoria (no requiere base de datos)

## Comandos Disponibles (Solo Administradores)

El bot soporta dos tipos de comandos:

### Comandos con Prefix `?` (Recomendado)
- `?setchannel [channel_id]` - Configura el canal de logs
- `?addchannel [channel_id]` - Agrega un canal de voz al tracking  
- `?togglebot` - Activa/desactiva los mensajes de log
- `?help` - Muestra ayuda con todos los comandos

### Slash Commands `/` (Alternativo)
- `/setchannel [channel_id]` - Configura el canal de logs
- `/addchannel [channel_id]` - Agrega un canal de voz al tracking
- `/togglebot` - Activa/desactiva los mensajes de log

## Configuración

### Variables de Entorno Requeridas
- `DISCORD_BOT_TOKEN`: Token del bot de Discord

### Permisos Necesarios del Bot
El bot necesita los siguientes permisos en Discord:
- Ver canales
- Enviar mensajes
- Usar comandos de barra
- Ver estado de voz

### Intents Requeridos
- Guilds
- GuildVoiceStates

## Formato de Logs

Los logs se envían como **Discord Embeds** con barra de color azul a la izquierda y mencionan al usuario con `@`.

**Entrada:**
```
[ENTRÓ] — Usuario: @NombreUsuario
Canal: Nombre del Canal
Hora: 2025-10-25 14:12 (CLT)
```

**Salida:**
```
[SALIÓ] — Usuario: @NombreUsuario
Canal: Nombre del Canal
Hora: 2025-10-25 15:03 (CLT)
Duración en canal: 0h51m
```

## Arquitectura
- **index.js**: Archivo principal con toda la lógica del bot
- Configuración en memoria usando objetos JavaScript
- Sistema de tracking de sesiones con Map
- Formateo de tiempo a zona horaria CLT

## Cómo Obtener IDs de Canales
1. Habilita el Modo Desarrollador en Discord (Configuración de Usuario → Avanzado → Modo Desarrollador)
2. Haz clic derecho en el canal deseado
3. Selecciona "Copiar ID"

## Estado Actual
Bot completamente funcional con todos los comandos implementados y sistema de tracking activo.

## Última Actualización
2025-10-26: Implementación inicial completa
