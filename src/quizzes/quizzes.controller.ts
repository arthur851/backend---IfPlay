import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from "@nestjs/common"
import type { Request } from "express"
import { QuizzesService } from "./quizzes.service.js"
import { CriarQuizDto } from "./dto/criar-quiz.dto.js"
import { AtualizarQuizDto } from "./dto/atualizar-quiz.dto.js"
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js"
@Controller("quizzes")
@UseGuards(JwtAuthGuard)
export class QuizzesController {
    constructor(private quizzesService: QuizzesService) {}
    @Get()
    buscarTodos(@Req() request: Request) {
        return this.quizzesService.buscarTodos((request as any).user.sub)
    }
    @Get(":id")
    buscarPorId(@Param("id", ParseIntPipe) id: number, @Req() request: Request) {
        return this.quizzesService.buscarPorId(id, (request as any).user.sub)
    }
    @Post()
    criar(@Body() dados: CriarQuizDto, @Req() request: Request) {
        return this.quizzesService.criar(dados, (request as any).user.sub)
    }
    @Patch(":id")
    atualizar(@Param("id", ParseIntPipe) id: number, @Body() dados: AtualizarQuizDto, @Req() request: Request) {
        return this.quizzesService.atualizar(id, dados, (request as any).user.sub)
    }
    @Delete(":id")
    excluir(@Param("id", ParseIntPipe) id: number, @Req() request: Request) {
        return this.quizzesService.excluir(id, (request as any).user.sub)
    }
}