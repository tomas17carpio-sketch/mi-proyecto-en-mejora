/**
 * Configuración y conexión a la base de datos
 * Soporta múltiples tipos de bases de datos según la configuración
 */

const { Sequelize, DataTypes } = require('sequelize');
const bcrypt = require('bcrypt');
const config = require('../config/env');
const logger = require('../../shared/utils/logger');
const fs = require('fs');
const path = require('path');

// Asegurar que el directorio de la base de datos exista
if (config.database.type === 'sqlite') {
  const dbDir = path.dirname(config.database.path);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }
}

// Configuración de Sequelize según el tipo de base de datos
let sequelizeConfig;

switch (config.database.type) {
  case 'sqlite':
    sequelizeConfig = {
      dialect: 'sqlite',
      storage: config.database.path,
      logging: (msg) => logger.debug(msg),
      define: {
        timestamps: true,
        underscored: true,
        freezeTableName: true
      }
    };
    break;
    
  case 'postgres':
    sequelizeConfig = {
      dialect: 'postgres',
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      username: config.database.user,
      password: config.database.password,
      logging: (msg) => logger.debug(msg),
      define: {
        timestamps: true,
        underscored: true,
        freezeTableName: true
      },
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    };
    break;
    
  case 'mysql':
    sequelizeConfig = {
      dialect: 'mysql',
      host: config.database.host,
      port: config.database.port,
      database: config.database.name,
      username: config.database.user,
      password: config.database.password,
      logging: (msg) => logger.debug(msg),
      define: {
        timestamps: true,
        underscored: true,
        freezeTableName: true
      },
      pool: {
        max: 10,
        min: 0,
        acquire: 30000,
        idle: 10000
      }
    };
    break;
    
  default:
    throw new Error(`Tipo de base de datos no soportado: ${config.database.type}`);
}

// Crear instancia de Sequelize
const sequelize = new Sequelize(sequelizeConfig);

// Definición del modelo User
const UserModel = sequelize.define('User', {
  id: {
    type: DataTypes.UUID,
    defaultValue: DataTypes.UUIDV4,
    primaryKey: true,
  },
  name: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { len: [2, 50] }
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true,
    validate: { isEmail: true }
  },
  password: {
    type: DataTypes.STRING,
    allowNull: false,
    validate: { notEmpty: true, len: [8] }
  },
  role: {
    type: DataTypes.ENUM('user', 'admin'),
    defaultValue: 'user',
    allowNull: false
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    allowNull: false
  },
  emailVerified: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
    allowNull: false
  },
  verificationToken: { type: DataTypes.STRING, allowNull: true },
  verificationTokenExpires: { type: DataTypes.DATE, allowNull: true },
  passwordResetToken: { type: DataTypes.STRING, allowNull: true },
  passwordResetTokenExpires: { type: DataTypes.DATE, allowNull: true }
}, {
  tableName: 'users',
  timestamps: true,
  hooks: {
    beforeCreate: async (user) => {
      if (user.password) {
        const saltRounds = 10;
        user.password = await bcrypt.hash(user.password, saltRounds);
      }
    },
    beforeUpdate: async (user) => {
      if (user.changed('password')) {
        const saltRounds = 10;
        user.password = await bcrypt.hash(user.password, saltRounds);
      }
    }
  }
});

/**
 * Conecta a la base de datos y sincroniza los modelos
 */
const connectDatabase = async () => {
  try {
    await sequelize.authenticate();
    logger.info(`Conexión a ${config.database.type} establecida correctamente`);
    
    if (config.environment === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('Modelos sincronizados con la base de datos');
    }
    
    return sequelize;
  } catch (error) {
    logger.error('Error al conectar a la base de datos:', error);
    throw error;
  }
};

/**
 * Cierra la conexión a la base de datos
 */
const closeDatabase = async () => {
  try {
    await sequelize.close();
    logger.info('Conexión a la base de datos cerrada');
  } catch (error) {
    logger.error('Error al cerrar la conexión a la base de datos:', error);
    throw error;
  }
};

module.exports = {
  sequelize,
  connectDatabase,
  closeDatabase,
  UserModel // Exportar el modelo desde aquí
};