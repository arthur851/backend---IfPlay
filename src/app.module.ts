import { Module } from "@nestjs/common"
import { ConfigModule, ConfigService } from "@nestjs/config"
import { SequelizeModule } from "@nestjs/sequelize"
import { databaseConfig } from "./config/database.config.js"
import { DatabaseAssociations } from "./config/database-associations.js"
import { UsuariosModule } from "./usuarios/usuarios.module.js"
import { AuthModule } from "./auth/auth.module.js"
import { QuizzesModule } from "./quizzes/quizzes.module.js"
import { PerguntasModule } from "./perguntas/perguntas.module.js"
import { PartidasModule } from "./partidas/partidas.module.js"
import { RespostasModule } from "./respostas/respostas.module.js"
@Module({
    imports: [
        ConfigModule.forRoot({
            isGlobal: true
        }),
        SequelizeModule.forRootAsync({
            imports: [ConfigModule],
            inject: [ConfigService],
            useFactory: databaseConfig
        }),
        UsuariosModule,
        AuthModule,
        QuizzesModule,
        PerguntasModule,
        PartidasModule,
        RespostasModule
    ],
    providers: [DatabaseAssociations]
})
export class AppModule {}