import { AllowNull, BelongsToMany, Column, DataType, Model, PrimaryKey, Table, AutoIncrement } from "sequelize-typescript";
import User from "./User";
import Follower from "./Follower";

@Table({
    underscored: true,
    tableName: 'vacations'
})
export default class Vacation extends Model {

    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    id: number

    @AllowNull(false)
    @Column(DataType.STRING)
    destination: string

    @AllowNull(false)
    @Column(DataType.TEXT)
    description: string

    @AllowNull(false)
    @Column(DataType.DATEONLY)
    startDate: Date

    @AllowNull(false)
    @Column(DataType.DATEONLY)
    endDate: Date

    @AllowNull(false)
    @Column(DataType.DECIMAL(10, 2))
    price: number

    @Column(DataType.STRING)
    imageFileName: string

    @BelongsToMany(() => User, () => Follower)
    users: User[]

}

