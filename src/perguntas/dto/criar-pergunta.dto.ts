import { IsArray, IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, Min, ValidateNested, ArrayMinSize } from "class-validator"
import { Type } from "class-transformer"
import { CriarAlternativaDto } from "./criar-laternativa.dto.js"
export class CriarPerguntaDto {
    @IsString()
    @IsNotEmpty()
    enunciado: string
    @IsEnum(["multipla_escolha", "verdadeiro_falso"])
    tipo: string
    @IsInt()
    @Min(1)
    @IsOptional()
    pontos?: number
    @IsInt()
    @Min(1)
    @IsOptional()
    tempo_limite?: number
    @IsInt()
    @Min(0)
    ordem: number
    @IsArray()
    @ArrayMinSize(2)
    @ValidateNested({ each: true })
    @Type(() => CriarAlternativaDto)
    alternativas: CriarAlternativaDto[]
}