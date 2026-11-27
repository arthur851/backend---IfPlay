import { IsInt, Min } from "class-validator"
export class EnviarRespostaDto {
    @IsInt()
    @Min(1)
    id_participante: number
    @IsInt()
    @Min(1)
    id_pergunta: number
    @IsInt()
    @Min(1)
    id_alternativa: number
    @IsInt()
    @Min(0)
    tempo_resposta_ms: number
}