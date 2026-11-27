import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default } from "sequelize-typescript"
@Table({
    tableName: "quizzes",
    timestamps: false
})
export class Quiz extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_usuario: number
    @AllowNull(false)
    @Column(DataType.STRING(150))
    declare titulo: string
    @AllowNull(true)
    @Column(DataType.TEXT)
    declare descricao: string
    @AllowNull(true)
    @Column(DataType.STRING(100))
    declare categoria: string
    @AllowNull(false)
    @Column({
        type: DataType.STRING(10),
        unique: true
    })
    declare codigo: string
    @Default(true)
    @Column(DataType.BOOLEAN)
    declare publico: boolean
    @Default(DataType.NOW)
    @Column(DataType.DATE)
    declare data_criacao: Date
}