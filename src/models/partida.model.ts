import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default } from "sequelize-typescript"
@Table({ tableName: "partidas", timestamps: false })
export class Partida extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_quiz: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_anfitriao: number
    @AllowNull(false)
    @Column({ type: DataType.STRING(10), unique: true })
    declare codigo: string
    @Default("aguardando")
    @Column(DataType.ENUM("aguardando", "em_andamento", "finalizada"))
    declare status: string
    @AllowNull(true)
    @Column(DataType.DATE)
    declare data_inicio: Date
    @AllowNull(true)
    @Column(DataType.DATE)
    declare data_fim: Date
    @Default(0)
    @Column(DataType.INTEGER)
    declare pergunta_atual: number
    @AllowNull(true)
    @Column(DataType.DATE)
    declare inicio_rodada: Date | null
}