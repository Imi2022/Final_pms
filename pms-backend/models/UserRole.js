// models/userRoleModel.js
const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./userModel");
const Role = require("./Role");

const UserRole = sequelize.define(
  "UserRole",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    user_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: User, key: "id" },
      onDelete: "CASCADE",
    },
    role_id: {
      type: DataTypes.INTEGER,
      allowNull: false,
      references: { model: Role, key: "role_id" },
      onDelete: "CASCADE",
    },
  },
  {
    tableName: "user_roles",
    timestamps: true, // optional
    underscored: true, // matches snake_case in DB
  }
);

// Associations
User.belongsToMany(Role, {
  through: UserRole,
  foreignKey: "id",
  otherKey: "role_id",
  as: "roles",
});

Role.belongsToMany(User, {
  through: UserRole,
  foreignKey: "role_id",
  otherKey: "id",
  as: "users",
});

module.exports = UserRole;
