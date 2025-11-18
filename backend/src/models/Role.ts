import { AllowNull, Column, DataType, HasMany, Model, PrimaryKey, Table, AutoIncrement } from "sequelize-typescript";
import User from "./User";

@Table({
    underscored: true,
    tableName: 'roles'
})
export default class Role extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id: number

    @AllowNull(false)
    @Column(DataType.STRING)
    roleName: string

    @HasMany(() => User)
    users: User[]

}

