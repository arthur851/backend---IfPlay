import { Controller, Post, Get, Body, Param, ParseIntPipe, Headers } from "@nestjs/common"
import { RespostasService } from "./respostas.service.js"
import { EnviarRespostaDto } from "./dto/enviar-resposta.dto.js"
@Controller("partidas/:partidaId")
export class RespostasController {
    constructor(private respostasService: RespostasService) {}
    @Post("respostas")
    enviar(
        @Param("partidaId", ParseIntPipe) partidaId: number,
        @Body() dados: EnviarRespostaDto,
        @Headers("x-participante-token") token: string
    ) {
        return this.respostasService.enviar(partidaId, dados, token)
    }
    @Get("ranking")
    buscarRanking(@Param("partidaId", ParseIntPipe) partidaId: number) {
        return this.respostasService.buscarRanking(partidaId)
    }
    @Get("minhas-respostas")
    buscarMinhasRespostas(
        @Param("partidaId", ParseIntPipe) partidaId: number,
        @Headers("x-participante-token") token: string
    ) {
        return this.respostasService.buscarMinhasRespostas(partidaId, token)
    }
}