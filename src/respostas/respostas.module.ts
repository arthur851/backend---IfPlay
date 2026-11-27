import { Module } from "@nestjs/common"
import { SequelizeModule } from "@nestjs/sequelize"
import { Partida } from "../models/partida.model.js"
import { Participante } from "../models/participante.model.js"
import { Pergunta } from "../models/pergunta.model.js"
import { Alternativa } from "../models/alternativa.model.js"
import { Resposta } from "../models/resposta.model.js"
import { RespostasController } from "./respostas.controller.js"
import { RespostasService } from "./respostas.service.js"
@Module({
    imports: [
        SequelizeModule.forFeature([
            Partida,
            Participante,
            Pergunta,
            Alternativa,
            Resposta
        ])
    ],
    controllers: [RespostasController],
    providers: [RespostasService]
})
export class RespostasModule {}