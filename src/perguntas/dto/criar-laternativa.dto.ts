import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from "class-validator"
export class CriarAlternativaDto {
    @IsString()
    @IsNotEmpty()
    texto: string
    @IsBoolean()
    @IsOptional()
    correta?: boolean
    @IsInt()
    @Min(0)
    @IsOptional()
    ordem?: number
}