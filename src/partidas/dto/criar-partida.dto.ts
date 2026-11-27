import { IsInt, Min } from "class-validator"
export class CriarPartidaDto {
    @IsInt()
    @Min(1)
    id_quiz: number
}