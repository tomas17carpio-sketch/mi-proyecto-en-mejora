/**
 * @fileoverview Mapper for User entities and DTOs.
 * @author Your AI Assistant
 * @version 1.0.0
 */

const BaseMapper = require('./BaseMapper');
// const User = require('../../domain/user/User');
// const UserRoles = require('../../domain/user/UserRoles');

class UserMapper extends BaseMapper {
  // static toDomain(dto) { ... }
  static toResponse(user) {
    if (!user) return null;
    return {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role, // Assuming role is a string or value object with a `name` property
      isActive: user.isActive,
      createdAt: user.createdAt.toISOString(),
    };
  }
  // static toResponseArray(users) { return super.mapArray(users); }
}

module.exports = UserMapper;