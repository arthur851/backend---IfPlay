import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Req, UseGuards } from "@nestjs/common"
import { PartidasService } from "./partidas.service.js"
import { CriarPartidaDto } from "./dto/criar-partida.dto.js"
import { EntrarPartidaDto } from "./dto/entrar-partida.dto.js"
import { JwtAuthGuard } from "../auth/guards/jwt-auth.guard.js"
import type { Request } from "express"
@Controller("partidas")
export class PartidasController {
    constructor(private partidasService: PartidasService) {}
    @Post()
    @UseGuards(JwtAuthGuard)
    criar(@Body() dados: CriarPartidaDto, @Req() request: any) {
        return this.partidasService.criar(dados, request.user.sub)
    }
    @Post("entrar")
    entrar(@Body() dados: EntrarPartidaDto) {
        return this.partidasService.entrar(dados)
    }
    @Get("ativa")
    @UseGuards(JwtAuthGuard)
    buscarAtiva(@Req() request: any) {
        return this.partidasService.buscarAtiva(request.user.sub)
    }
    @Get(":id")
    buscarPorId(@Param("id", ParseIntPipe) id: number) {
        return this.partidasService.buscarPorId(id)
    }
    @Patch(":id/iniciar")
    @UseGuards(JwtAuthGuard)
    iniciar(@Param("id", ParseIntPipe) id: number, @Req() request: any) {
        return this.partidasService.iniciar(id, request.user.sub)
    }
    @Patch(":id/encerrar")
    @UseGuards(JwtAuthGuard)
    encerrar(@Param("id", ParseIntPipe) id: number, @Req() request: any) {
        return this.partidasService.encerrar(id, request.user.sub)
    }
    @Get(":id/resultado")
    buscarResultado(@Param("id", ParseIntPipe) id: number) {
        return this.partidasService.buscarResultado(id)
    }
    @Patch(":id/avancar")
    @UseGuards(JwtAuthGuard)
    avancarPergunta(@Param("id", ParseIntPipe) id: number, @Req() request: any) {
        return this.partidasService.avancarPergunta(id, request.user.sub)
    }
}   