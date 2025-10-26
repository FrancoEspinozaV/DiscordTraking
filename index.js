const { Client, GatewayIntentBits, PermissionFlagsBits, SlashCommandBuilder, REST, Routes, EmbedBuilder } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const config = {
  logChannelId: null,
  trackedChannels: new Set(),
  botEnabled: true,
  userSessions: new Map(),
};

function formatCLTTime(date) {
  const formatted = date.toLocaleString('es-CL', {
    timeZone: 'America/Santiago',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  });
  
  const match = formatted.match(/(\d{2})-(\d{2})-(\d{4}),?\s*(\d{2}):(\d{2})/);
  if (match) {
    return `${match[3]}-${match[2]}-${match[1]} ${match[4]}:${match[5]} (CLT)`;
  }
  
  return formatted + ' (CLT)';
}

function calculateDuration(startTime, endTime) {
  const diffMs = endTime - startTime;
  const hours = Math.floor(diffMs / (1000 * 60 * 60));
  const minutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
  
  return `${hours}h${String(minutes).padStart(2, '0')}m`;
}

async function sendLog(embed) {
  if (!config.botEnabled || !config.logChannelId) return;
  
  try {
    const logChannel = await client.channels.fetch(config.logChannelId);
    if (logChannel) {
      await logChannel.send({ embeds: [embed] });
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
    
    const embed = new EmbedBuilder()
      .setColor(0x3498DB)
      .setDescription(`**[ENTRÓ]** — Usuario: <@${userId}>\nCanal: ${channel.name}\nHora: ${formatCLTTime(joinTime)}`);
    
    await sendLog(embed);
  }
  
  if (oldChannelId && config.trackedChannels.has(oldChannelId)) {
    const startTime = config.userSessions.get(sessionKey);
    
    if (startTime) {
      const endTime = new Date();
      const duration = calculateDuration(startTime, endTime);
      const channel = oldState.channel;
      
      const embed = new EmbedBuilder()
        .setColor(0x3498DB)
        .setDescription(`**[SALIÓ]** — Usuario: <@${userId}>\nCanal: ${channel.name}\nHora: ${formatCLTTime(endTime)}\nDuración en canal: ${duration}`);
      
      await sendLog(embed);
      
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

client.on('messageCreate', async message => {
  if (message.author.bot) return;
  if (!message.content.startsWith('?')) return;
  
  const hasAdminPermissions = message.member.permissions.has(PermissionFlagsBits.Administrator);
  
  if (!hasAdminPermissions) {
    return message.reply('❌ No tienes permisos de administrador para usar este comando.');
  }
  
  const args = message.content.slice(1).trim().split(/ +/);
  const command = args[0].toLowerCase();
  
  if (command === 'setchannel') {
    const channelId = args[1];
    
    if (!channelId) {
      return message.reply('❌ Debes proporcionar el ID del canal. Uso: `?setchannel [ID_del_canal]`');
    }
    
    try {
      const channel = await client.channels.fetch(channelId);
      
      if (!channel || !channel.isTextBased()) {
        return message.reply('❌ ID de canal inválido o el canal no es un canal de texto.');
      }
      
      config.logChannelId = channelId;
      return message.reply(`✅ Canal de logs configurado: **${channel.name}**`);
    } catch (error) {
      return message.reply('❌ No se pudo encontrar el canal con ese ID.');
    }
  }
  
  if (command === 'addchannel') {
    const channelId = args[1];
    
    if (!channelId) {
      return message.reply('❌ Debes proporcionar el ID del canal. Uso: `?addchannel [ID_del_canal]`');
    }
    
    try {
      const channel = await client.channels.fetch(channelId);
      
      if (!channel || channel.type !== 2) {
        return message.reply('❌ ID de canal inválido o el canal no es un canal de voz.');
      }
      
      config.trackedChannels.add(channelId);
      return message.reply(`✅ Canal de voz agregado al tracking: **${channel.name}**`);
    } catch (error) {
      return message.reply('❌ No se pudo encontrar el canal con ese ID.');
    }
  }
  
  if (command === 'togglebot') {
    config.botEnabled = !config.botEnabled;
    const status = config.botEnabled ? 'activados ✅' : 'desactivados ❌';
    return message.reply(`Los mensajes de log han sido ${status}`);
  }
  
  if (command === 'help' || command === 'ayuda') {
    const helpMessage = `
**📋 Comandos Disponibles (Solo Administradores)**

\`?setchannel [ID_canal]\` - Configura el canal donde se enviarán los logs
\`?addchannel [ID_canal]\` - Agrega un canal de voz al tracking
\`?togglebot\` - Activa o desactiva los mensajes de log
\`?help\` - Muestra este mensaje de ayuda

**ℹ️ Cómo obtener IDs de canales:**
1. Habilita el Modo Desarrollador en Discord
2. Click derecho en el canal → Copiar ID
    `;
    return message.reply(helpMessage);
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
    console.log(`Servidores detectados: ${client.guilds.cache.size}`);
    
    if (client.guilds.cache.size === 0) {
      console.log('⚠️  ADVERTENCIA: No se detectaron servidores.');
      console.log('⚠️  Asegúrate de que el bot esté invitado a un servidor con el scope "applications.commands"');
    }
    
    for (const guild of client.guilds.cache.values()) {
      await rest.put(
        Routes.applicationGuildCommands(client.user.id, guild.id),
        { body: commands }
      );
      console.log(`✅ Comandos registrados en: ${guild.name} (ID: ${guild.id})`);
    }
    
    console.log('Comandos slash registrados exitosamente');
  } catch (error) {
    console.error('❌ Error registrando comandos:', error);
  }
});

if (!process.env.DISCORD_BOT_TOKEN) {
  console.error('ERROR: No se encontró DISCORD_BOT_TOKEN en las variables de entorno');
  process.exit(1);
}

client.login(process.env.DISCORD_BOT_TOKEN);
