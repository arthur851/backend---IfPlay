import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default } from "sequelize-typescript"
@Table({
    tableName: "perguntas",
    timestamps: false
})
export class Pergunta extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_quiz: number
    @AllowNull(false)
    @Column(DataType.TEXT)
    declare enunciado: string
    @AllowNull(false)
    @Column(DataType.ENUM("multipla_escolha", "verdadeiro_falso"))
    declare tipo: string
    @Default(1000)
    @Column(DataType.INTEGER)
    declare pontos: number
    @Default(30)
    @Column(DataType.INTEGER)
    declare tempo_limite: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare ordem: number
}