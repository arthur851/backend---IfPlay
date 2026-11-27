import { Module } from "@nestjs/common"
import { SequelizeModule } from "@nestjs/sequelize"
import { Pergunta } from "../models/pergunta.model.js"
import { Alternativa } from "../models/alternativa.model.js"
import { Quiz } from "../models/quiz.model.js"
import { AuthModule } from "../auth/auth.module.js"
import { PerguntasController } from "./perguntas.controller.js"
import { PerguntasService } from "./perguntas.service.js"
import { Partida } from "../models/partida.model.js"
@Module({
    imports: [
        SequelizeModule.forFeature([Pergunta, Alternativa, Quiz, Partida]),
        AuthModule
    ],
    controllers: [PerguntasController],
    providers: [PerguntasService]
})
export class PerguntasModule {}