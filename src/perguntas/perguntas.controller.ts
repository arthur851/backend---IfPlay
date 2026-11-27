import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from "@nestjs/common"
import type { Request } from "express"
import { PerguntasService } from "./perguntas.service.js"
import { CriarPerguntaDto } from "./dto/criar-pergunta.dto.js"
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js"
@Controller("quizzes/:quizId/perguntas")
@UseGuards(JwtAuthGuard)
export class PerguntasController {
    constructor(private perguntasService: PerguntasService) {}
    @Get()
    buscarPorQuiz(@Param("quizId", ParseIntPipe) quizId: number, @Req() request: Request) {
        return this.perguntasService.buscarPorQuiz(quizId, (request as any).user.sub)
    }
    @Post()
    criar(@Param("quizId", ParseIntPipe) quizId: number, @Body() dados: CriarPerguntaDto, @Req() request: Request) {
        return this.perguntasService.criar(quizId, dados, (request as any).user.sub)
    }
    @Patch(":perguntaId")
    atualizar(@Param("quizId", ParseIntPipe) quizId: number, @Param("perguntaId", ParseIntPipe) perguntaId: number, @Body() dados: CriarPerguntaDto, @Req() request: Request) {
        return this.perguntasService.atualizar(quizId, perguntaId, dados, (request as any).user.sub)
    }
    @Delete(":perguntaId")
    excluir(@Param("quizId", ParseIntPipe) quizId: number, @Param("perguntaId", ParseIntPipe) perguntaId: number, @Req() request: Request) {
        return this.perguntasService.excluir(quizId, perguntaId, (request as any).user.sub)
    }
}