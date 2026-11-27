import { Table, Column, Model, DataType, PrimaryKey, AutoIncrement, AllowNull, Default, HasMany } from "sequelize-typescript"
@Table({
    tableName: "usuarios",
    timestamps: false
})
export class Usuario extends Model {
    @PrimaryKey
    @AutoIncrement
    @Column(DataType.INTEGER)
    declare id: number
    @AllowNull(false)
    @Column(DataType.STRING(100))
    declare nome: string
    @AllowNull(false)
    @Column({
        type: DataType.STRING(150),
        unique: true
    })
    declare email: string
    @AllowNull(false)
    @Column(DataType.STRING(255))
    declare senha: string
    @Default(DataType.NOW)
    @Column(DataType.DATE)
    declare data_cadastro: Date
    @Default(true)
    @Column(DataType.BOOLEAN)
    declare ativo: boolean
}