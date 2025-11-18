import { Column, DataType, ForeignKey, Model, Table } from "sequelize-typescript";
import User from "./User";
import Vacation from "./Vacation";

@Table({
    underscored: true,
    tableName: 'followers',
    timestamps: true
})
export default class Follower extends Model {

    @ForeignKey(() => User)
    @Column(DataType.INTEGER)
    userId: number

    @ForeignKey(() => Vacation)
    @Column(DataType.INTEGER)
    vacationId: number

}

