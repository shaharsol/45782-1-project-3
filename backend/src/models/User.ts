import { AllowNull, BelongsTo, BelongsToMany, Column, DataType, ForeignKey, Model, PrimaryKey, Table, AutoIncrement } from "sequelize-typescript";
import Role from "./Role";
import Vacation from "./Vacation";
import Follower from "./Follower";

@Table({
    underscored: true,
    tableName: 'users'
})
export default class User extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id: number

    @AllowNull(false)
    @Column(DataType.STRING)
    firstName: string

    @AllowNull(false)
    @Column(DataType.STRING)
    lastName: string

    @AllowNull(false)
    @Column(DataType.STRING)
    email: string

    @AllowNull(false)
    @Column(DataType.STRING)
    username: string

    @AllowNull(false)
    @Column(DataType.STRING)
    password: string

    @ForeignKey(() => Role)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    roleId: number

    @BelongsTo(() => Role)
    role: Role

    @BelongsToMany(() => Vacation, () => Follower)
    vacations: Vacation[]

}

