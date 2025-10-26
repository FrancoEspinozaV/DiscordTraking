# Bot de Discord - Tracking de Canales de Voz

Bot de Discord que monitorea automáticamente la entrada y salida de usuarios en canales de voz específicos, enviando logs detallados a un canal de texto configurado.

## 🚀 Características

- ✅ Monitoreo automático de canales de voz seleccionados
- ✅ Logs detallados con hora en zona horaria CLT (Chile)
- ✅ Cálculo automático de duración de permanencia
- ✅ Comandos exclusivos para administradores
- ✅ Sistema de activación/desactivación de logs
- ✅ No requiere base de datos (todo en memoria)

## 📋 Requisitos Previos

1. **Crear un bot en Discord:**
   - Ve a https://discord.com/developers/applications
   - Crea una nueva aplicación
   - En la sección "Bot", crea un bot
   - Copia el token del bot (lo necesitarás para configurar)

2. **Permisos necesarios del bot:**
   Al invitar el bot a tu servidor, asegúrate de darle estos permisos:
   - Ver canales
   - Enviar mensajes
   - Usar comandos de aplicación
   - Ver estado de voz

3. **Habilitar Intents en el portal de Discord:**
   - En la configuración del bot, habilita "SERVER MEMBERS INTENT"
   - Habilita "PRESENCE INTENT" (opcional)

## 🎮 Comandos Disponibles

Todos los comandos solo pueden ser usados por usuarios con permisos de administrador en el servidor.

El bot soporta **dos tipos de comandos**: Slash Commands (`/`) y Prefix Commands (`?`)

### Comandos con Prefix `?` (Recomendado)

#### `?setchannel [channel_id]`
Configura el canal de texto donde se enviarán todos los logs.
```
?setchannel 123456789012345678
```

#### `?addchannel [channel_id]`
Agrega un canal de voz a la lista de canales monitoreados.
```
?addchannel 987654321098765432
```

#### `?togglebot`
Activa o desactiva el envío de mensajes de log.
```
?togglebot
```

#### `?help`
Muestra la lista de comandos disponibles.
```
?help
```

### Slash Commands (Alternativo)

También puedes usar comandos slash si los configuraste correctamente:

- `/setchannel channel_id:[ID]`
- `/addchannel channel_id:[ID]`
- `/togglebot`

## 📝 Formato de Logs

Los logs se envían como **embeds con una barra de color azul** a la izquierda y **mencionan al usuario** directamente.

**Cuando un usuario entra a un canal monitoreado:**
```
[ENTRÓ] — Usuario: @FrancoEspinoza
Canal: ICC - Raid 2
Hora: 2025-10-25 14:12 (CLT)
```

**Cuando un usuario sale de un canal monitoreado:**
```
[SALIÓ] — Usuario: @FrancoEspinoza
Canal: ICC - Raid 2
Hora: 2025-10-25 15:03 (CLT)
Duración en canal: 0h51m
```

*Nota: Los mensajes aparecen como embeds con barra azul a la izquierda y el usuario es mencionado con @.*

## 🔧 Cómo Obtener IDs de Canales

1. Habilita el **Modo Desarrollador** en Discord:
   - Configuración de Usuario → Avanzado → Modo Desarrollador ✅

2. Para obtener el ID de un canal:
   - Haz clic derecho sobre el canal (de texto o voz)
   - Selecciona "Copiar ID"

## 🎯 Guía de Uso Rápida

1. **Configura el canal de logs:**
   ```
   /setchannel channel_id:[ID_DEL_CANAL_DE_TEXTO]
   ```

2. **Agrega canales de voz a monitorear:**
   ```
   /addchannel channel_id:[ID_DEL_PRIMER_CANAL_DE_VOZ]
   /addchannel channel_id:[ID_DEL_SEGUNDO_CANAL_DE_VOZ]
   ```

3. **¡Listo!** El bot comenzará a monitorear automáticamente cuando los usuarios entren o salgan de esos canales.

4. **Si necesitas desactivar temporalmente los logs:**
   ```
   /togglebot
   ```
   (Ejecuta el comando nuevamente para reactivar)

## ⚙️ Configuración Técnica

El bot está configurado para ejecutarse automáticamente. El token de Discord ya está configurado de forma segura en las variables de entorno de Replit.

## 💡 Notas Importantes

- **Almacenamiento en memoria:** La configuración (canal de logs, canales monitoreados) se mantiene solo mientras el bot está en ejecución. Si el bot se reinicia, deberás configurar nuevamente los canales.
- **Zona horaria:** Todos los timestamps se muestran en CLT (Chile Time, UTC-3).
- **Permisos:** Solo los administradores del servidor pueden usar los comandos de configuración.
- **Canales de voz múltiples:** Puedes agregar tantos canales de voz como necesites usando `/addchannel` múltiples veces.

## 🐛 Solución de Problemas

**El bot no responde a los comandos:**
- Verifica que el bot esté en línea en tu servidor
- Asegúrate de tener permisos de administrador
- Espera unos segundos después de que el bot se conecte para que registre los comandos

**No aparecen los logs:**
- Verifica que hayas configurado el canal de logs con `/setchannel`
- Confirma que el bot está activado (usa `/togglebot` si es necesario)
- Asegúrate de haber agregado los canales de voz con `/addchannel`

**El bot no puede enviar mensajes:**
- Verifica que el bot tenga permisos para enviar mensajes en el canal de logs configurado

## 📄 Licencia

Este proyecto es de código abierto.
