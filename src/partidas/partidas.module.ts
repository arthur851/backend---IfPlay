import { Resposta } from "../models/resposta.model.js"
import { Module } from "@nestjs/common"
import { SequelizeModule } from "@nestjs/sequelize"
import { Partida } from "../models/partida.model.js"
import { Participante } from "../models/participante.model.js"
import { Quiz } from "../models/quiz.model.js"
import { Usuario } from "../models/usuario.model.js"
import { AuthModule } from "../auth/auth.module.js"
import { PartidasController } from "./partidas.controller.js"
import { PartidasService } from "./partidas.service.js"
@Module({
    imports: [
        SequelizeModule.forFeature([Partida, Participante, Quiz, Usuario, Resposta]),
        AuthModule
    ],
    controllers: [PartidasController],
    providers: [PartidasService]
})
export class PartidasModule {}