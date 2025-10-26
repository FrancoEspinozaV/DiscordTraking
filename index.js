const { Client, GatewayIntentBits, PermissionFlagsBits, SlashCommandBuilder, REST, Routes } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
  ],
});

const config = {
  logChannelId: null,
  trackedChannels: new Set(),
  botEnabled: true,
  userSessions: new Map(),
};

function formatCLTTime(date) {
  const cltOffset = -3 * 60;
  const utcTime = date.getTime() + (date.getTimezoneOffset() * 60000);
  const cltTime = new Date(utcTime + (cltOffset * 60000));
  
  const year = cltTime.getFullYear();
  const month = String(cltTime.getMonth() + 1).padStart(2, '0');
  const day = String(cltTime.getDate()).padStart(2, '0');
  const hours = String(cltTime.getHours()).padStart(2, '0');
  const minutes = String(cltTime.getMinutes()).padStart(2, '0');
  
  return `${year}-${month}-${day} ${hours}:${minutes} (CLT)`;
}

function calculateDuration(startTime, endTime) {
  const diffMs = endTime - startTime;
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `${hours}h${String(minutes).padStart(2, '0')}m`;
}

async function sendLog(message) {
  if (!config.botEnabled || !config.logChannelId) return;
  
  try {
    const logChannel = await client.channels.fetch(config.logChannelId);
    if (logChannel) {
      await logChannel.send(message);
    }
  } catch (error) {
    console.error('Error sending log:', error);
  }
}

client.on('voiceStateUpdate', async (oldState, newState) => {
  const userId = newState.member.id;
  const username = newState.member.user.username;
  
  const oldChannelId = oldState.channelId;
  const newChannelId = newState.channelId;
  
  if (oldChannelId === newChannelId) return;
  
  const sessionKey = `${userId}-${oldChannelId}`;
  
  if (newChannelId && config.trackedChannels.has(newChannelId)) {
    const channel = newState.channel;
    const joinTime = new Date();
    
    config.userSessions.set(`${userId}-${newChannelId}`, joinTime);
    
    const logMessage = `[ENTRÓ] — Usuario: ${username}\nCanal: ${channel.name}\nHora: ${formatCLTTime(joinTime)}`;
    await sendLog(logMessage);
  }
  
  if (oldChannelId && config.trackedChannels.has(oldChannelId)) {
    const startTime = config.userSessions.get(sessionKey);
    
    if (startTime) {
      const endTime = new Date();
      const duration = calculateDuration(startTime, endTime);
      const channel = oldState.channel;
      
      const logMessage = `[SALIÓ] — Usuario: ${username}\nCanal: ${channel.name}\nHora: ${formatCLTTime(endTime)}\nDuración en canal: ${duration}`;
      await sendLog(logMessage);
      
      config.userSessions.delete(sessionKey);
    }
  }
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;
  
  const hasAdminPermissions = interaction.member.permissions.has(PermissionFlagsBits.Administrator);
  
  if (!hasAdminPermissions) {
    return interaction.reply({ content: 'No tienes permisos de administrador para usar este comando.', ephemeral: true });
  }
  
  if (interaction.commandName === 'setchannel') {
    const channelId = interaction.options.getString('channel_id');
    
    try {
      const channel = await client.channels.fetch(channelId);
      
      if (!channel || !channel.isTextBased()) {
        return interaction.reply({ content: 'ID de canal inválido o el canal no es un canal de texto.', ephemeral: true });
      }
      
      config.logChannelId = channelId;
      return interaction.reply({ content: `Canal de logs configurado: ${channel.name}`, ephemeral: true });
    } catch (error) {
      return interaction.reply({ content: 'No se pudo encontrar el canal con ese ID.', ephemeral: true });
    }
  }
  
  if (interaction.commandName === 'addchannel') {
    const channelId = interaction.options.getString('channel_id');
    
    try {
      const channel = await client.channels.fetch(channelId);
      
      if (!channel || channel.type !== 2) {
        return interaction.reply({ content: 'ID de canal inválido o el canal no es un canal de voz.', ephemeral: true });
      }
      
      config.trackedChannels.add(channelId);
      return interaction.reply({ content: `Canal de voz agregado al tracking: ${channel.name}`, ephemeral: true });
    } catch (error) {
      return interaction.reply({ content: 'No se pudo encontrar el canal con ese ID.', ephemeral: true });
    }
  }
  
  if (interaction.commandName === 'togglebot') {
    config.botEnabled = !config.botEnabled;
    const status = config.botEnabled ? 'activados' : 'desactivados';
    return interaction.reply({ content: `Los mensajes de log han sido ${status}.`, ephemeral: true });
  }
});

client.once('ready', async () => {
  console.log(`Bot conectado como ${client.user.tag}`);
  
  const commands = [
    new SlashCommandBuilder()
      .setName('setchannel')
      .setDescription('Configura el canal donde se enviarán los logs')
      .addStringOption(option =>
        option.setName('channel_id')
          .setDescription('ID del canal de texto')
          .setRequired(true)
      ),
    new SlashCommandBuilder()
      .setName('addchannel')
      .setDescription('Agrega un canal de voz al tracking')
      .addStringOption(option =>
        option.setName('channel_id')
          .setDescription('ID del canal de voz')
          .setRequired(true)
      ),
    new SlashCommandBuilder()
      .setName('togglebot')
      .setDescription('Activa o desactiva los mensajes de log')
  ].map(command => command.toJSON());
  
  const rest = new REST({ version: '10' }).setToken(process.env.DISCORD_BOT_TOKEN);
  
  try {
    console.log('Registrando comandos slash...');
    
    for (const guild of client.guilds.cache.values()) {
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guild.id),
        { body: commands }
      );
      console.log(`Comandos registrados en el servidor: ${guild.name}`);
    }
    
    console.log('Comandos slash registrados exitosamente');
  } catch (error) {
    console.error('Error registrando comandos:', error);
  }
});

if (!process.env.DISCORD_BOT_TOKEN) {
  console.error('ERROR: No se encontró DISCORD_BOT_TOKEN en las variables de entorno');
  process.exit(1);
}

client.login(process.env.DISCORD_BOT_TOKEN);
