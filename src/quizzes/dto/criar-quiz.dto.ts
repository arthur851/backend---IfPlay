import { IsBoolean, IsNotEmpty, IsOptional, IsString, MaxLength } from "class-validator"
export class CriarQuizDto {
    @IsString()
    @IsNotEmpty()
    @MaxLength(150)
    titulo: string
    @IsString()
    @IsOptional()
    descricao?: string
    @IsString()
    @IsOptional()
    @MaxLength(100)
    categoria?: string
    @IsBoolean()
    @IsOptional()
    publico?: boolean
}