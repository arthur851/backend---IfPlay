import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default } from "sequelize-typescript"
@Table({ tableName: "participantes", timestamps: false })
export class Participante extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @AllowNull(false)
    @Column(DataType.INTEGER)
    declare id_partida: number
    @AllowNull(true)
    @Column(DataType.INTEGER)
    declare id_usuario: number
    @AllowNull(false)
    @Column(DataType.STRING(100))
    declare nome_exibicao: string
    @Default(0)
    @Column(DataType.INTEGER)
    declare pontuacao: number
    @AllowNull(true)
    @Column(DataType.INTEGER)
    declare posicao: number
    @Default(DataType.NOW)
    @Column(DataType.DATE)
    declare data_entrada: Date
    @AllowNull(true)
    @Column(DataType.STRING(64))
    declare token_hash: string | null
}