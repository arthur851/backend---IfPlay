import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectModel } from "@nestjs/sequelize"
import { randomBytes } from "crypto"
import { Quiz } from "../models/quiz.model.js"
import { CriarQuizDto } from "./dto/criar-quiz.dto.js"
import { AtualizarQuizDto } from "./dto/atualizar-quiz.dto.js"
@Injectable()
export class QuizzesService {
    constructor(
        @InjectModel(Quiz)
        private quizModel: typeof Quiz
    ) {}
    async buscarTodos(id_usuario: number) {
        return await this.quizModel.findAll({
            where: { id_usuario }
        })
    }
    async buscarPorId(id: number, id_usuario: number) {
        const quiz = await this.quizModel.findOne({
            where: { id, id_usuario },
            include: [
                {
                    association: "perguntas",
                    include: [{ association: "alternativas" }]
                }
            ]
        })
        if (!quiz) {
            throw new NotFoundException("Quiz não encontrado")
        }
        return quiz
    }
    async criar(dados: CriarQuizDto, id_usuario: number) {
        const codigo = randomBytes(4).toString("hex").toUpperCase()
        return await this.quizModel.create({
            ...dados,
            id_usuario,
            codigo
        } as any)
    }
    async atualizar(id: number, dados: AtualizarQuizDto, id_usuario: number) {
        const quiz = await this.quizModel.findOne({
            where: { id, id_usuario }
        })
        if (!quiz) {
            throw new NotFoundException("Quiz não encontrado")
        }
        return await quiz.update(dados)
    }
    async excluir(id: number, id_usuario: number) {
        const quiz = await this.quizModel.findOne({
            where: { id, id_usuario }
        })
        if (!quiz) {
            throw new NotFoundException("Quiz não encontrado")
        }
        await quiz.destroy()
        return { mensagem: "Quiz excluído com sucesso" }
    }
}