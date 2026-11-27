import { Module } from "@nestjs/common"
import { SequelizeModule } from "@nestjs/sequelize"
import { Quiz } from "../models/quiz.model.js"
import { AuthModule } from "../auth/auth.module.js"
import { QuizzesController } from "./quizzes.controller.js"
import { QuizzesService } from "./quizzes.service.js"
@Module({
    imports: [
        SequelizeModule.forFeature([Quiz]),
        AuthModule
    ],
    controllers: [QuizzesController],
    providers: [QuizzesService]
})
export class QuizzesModule {}