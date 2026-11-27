import { IsNotEmpty, IsString, MaxLength } from "class-validator"
export class EntrarPartidaDto {
    @IsString()
    @IsNotEmpty()
    codigo: string
    @IsString()
    @IsNotEmpty()
    @MaxLength(100)
    nome_exibicao: string
}