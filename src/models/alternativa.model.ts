import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default, ForeignKey } from "sequelize-typescript"
import { Pergunta } from "./pergunta.model.js"
@Table({
    tableName: "alternativas",
    timestamps: false
})
export class Alternativa extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @ForeignKey(() => Pergunta)
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_pergunta: number
    @AllowNull(false)
    @Column(DataType.STRING(255))
    declare texto: string
    @Default(false)
    @Column(DataType.BOOLEAN)
    declare correta: boolean
    @Default(0)
    @Column(DataType.INTEGER)
    declare ordem: number
}