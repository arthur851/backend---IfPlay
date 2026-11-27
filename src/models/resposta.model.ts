import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default } from "sequelize-typescript"
@Table({ tableName: "respostas", timestamps: false })
export class Resposta extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_participante: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_pergunta: number
    @AllowNull(true)
    @Column(DataType.INTEGER)
    declare id_alternativa: number
    @Default(false)
    @Column(DataType.BOOLEAN)
    declare correta: boolean
    @Default(0)
    @Column(DataType.INTEGER)
    declare pontos_obtidos: number
    @AllowNull(true)
    @Column(DataType.INTEGER)
    declare tempo_resposta_ms: number
    @Default(DataType.NOW)
    @Column(DataType.DATE)
    declare data_resposta: Date
}