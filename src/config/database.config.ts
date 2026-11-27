import { SequelizeModuleOptions } from "@nestjs/sequelize"
import { ConfigService } from "@nestjs/config"
import { Usuario } from "../models/usuario.model.js"
import { Quiz } from "../models/quiz.model.js"
import { Pergunta } from "../models/pergunta.model.js"
import { Alternativa } from "../models/alternativa.model.js"
import { Partida } from "../models/partida.model.js"
import { Participante } from "../models/participante.model.js"
import { Resposta } from "../models/resposta.model.js"
export const databaseConfig = (configService: ConfigService): SequelizeModuleOptions => ({
    dialect: "mysql",
    host: configService.get<string>("DB_HOST"),
    port: Number(configService.get<string>("DB_PORT") ?? 3306),
    username: configService.get<string>("DB_USER"),
    password: configService.get<string>("DB_PASSWORD"),
    database: configService.get<string>("DB_NAME"),
    models: [Usuario, Quiz, Pergunta, Alternativa, Partida, Participante, Resposta],
    synchronize: false,
    logging: false
})