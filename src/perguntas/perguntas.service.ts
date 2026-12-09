import { Injectable, NotFoundException, BadRequestException } from "@nestjs/common"
import { InjectModel } from "@nestjs/sequelize"
import { Pergunta } from "../models/pergunta.model.js"
import { Alternativa } from "../models/alternativa.model.js"
import { Quiz } from "../models/quiz.model.js"
import { CriarPerguntaDto } from "./dto/criar-pergunta.dto.js"
import { ConflictException } from "@nestjs/common"
import { Partida } from "../models/partida.model.js"
@Injectable()
export class PerguntasService {
    constructor(
        @InjectModel(Pergunta)
        private perguntaModel: typeof Pergunta,
        @InjectModel(Alternativa)
        private alternativaModel: typeof Alternativa,
        @InjectModel(Quiz)
        private quizModel: typeof Quiz,
        @InjectModel(Partida)
        private partidaModel: typeof Partida
    ) {}
    async buscarPorQuiz(id_quiz: number, id_usuario: number) {
        const quiz = await this.quizModel.findOne({
            where: { id: id_quiz, id_usuario }
        })
        if (!quiz) {
            throw new NotFoundException("Quiz não encontrado")
        }
        return await this.perguntaModel.findAll({
            where: { id_quiz },
            include: [{ association: "alternativas" }],
            order: [["ordem", "ASC"]]
        })
    }
    async criar(id_quiz: number, dados: CriarPerguntaDto, id_usuario: number) {
        const quiz = await this.quizModel.findOne({
            where: { id: id_quiz, id_usuario }
        })
        if (!quiz) {
            throw new NotFoundException("Quiz não encontrado")
        }
        const quantidadeCorretas = dados.alternativas.filter(alternativa => alternativa.correta === true).length
        if (quantidadeCorretas !== 1) {
            throw new BadRequestException("A pergunta deve possuir exatamente uma alternativa correta")
        }
        if (dados.tipo === "verdadeiro_falso" && dados.alternativas.length !== 2) {
            throw new BadRequestException("Perguntas de verdadeiro ou falso devem possuir duas alternativas")
        }
        const pergunta = await this.perguntaModel.create({
            id_quiz,
            enunciado: dados.enunciado,
            tipo: dados.tipo,
            pontos: dados.pontos ?? 1000,
            tempo_limite: dados.tempo_limite ?? 30,
            ordem: dados.ordem
        } as any)
        await this.alternativaModel.bulkCreate(
            dados.alternativas.map((alternativa, index) => ({
                ...alternativa,
                id_pergunta: pergunta.id,
                correta: alternativa.correta ?? false,
                ordem: alternativa.ordem ?? index
            })) as any
        )
        return await this.perguntaModel.findByPk(pergunta.id, {
            include: [{ association: "alternativas" }]
        })
    }
    async verificarPermissaoEdicao(id_quiz: number, id_usuario: number) {
        const quiz = await this.quizModel.findOne({
            where: {
                id: id_quiz,
                id_usuario
            }
        })
        if (!quiz) {
            throw new NotFoundException("Quiz não encontrado")
        }
        const partida = await this.partidaModel.findOne({
            where: {
                id_quiz
            }
        })
        if (partida) {
            throw new ConflictException("Este quiz já possui partidas e não pode ser modificado")
        }
    }
    
    async atualizar(id_quiz: number, id_pergunta: number, dados: CriarPerguntaDto, id_usuario: number) {
        return await this.perguntaModel.sequelize!.transaction(async transaction=>{
            const quiz = await this.quizModel.findOne({
                where: { id: id_quiz, id_usuario },
                transaction,
                lock: transaction.LOCK.UPDATE
            })
            if(!quiz){
                throw new NotFoundException("Quiz não encontrado")
            }
            const partidas = await this.partidaModel.findAll({
                where: { id_quiz },
                transaction
            })
            if(partidas.some(partida=>partida.status !== "finalizada")){
                throw new ConflictException("Este quiz possui uma partida aguardando ou em andamento. Finalize a partida antes de editar.")
            }
            const pergunta = await this.perguntaModel.findOne({
                where: { id: id_pergunta, id_quiz },
                transaction,
                lock: transaction.LOCK.UPDATE
            })
            if(!pergunta){
                throw new NotFoundException("Pergunta não encontrada neste quiz")
            }
            if(dados.tipo !== pergunta.tipo){
                throw new BadRequestException("Não é permitido alterar o tipo da pergunta")
            }
            if(dados.ordem !== pergunta.ordem){
                throw new BadRequestException("Não é permitido alterar a ordem da pergunta")
            }
            if(dados.pontos !== undefined && dados.pontos !== pergunta.pontos){
                throw new BadRequestException("Não é permitido alterar a pontuação da pergunta")
            }
            if(dados.tempo_limite !== undefined && dados.tempo_limite !== pergunta.tempo_limite){
                throw new BadRequestException("Não é permitido alterar o tempo limite da pergunta")
            }
            const alternativasAtuais = await this.alternativaModel.findAll({
                where: { id_pergunta },
                order: [["ordem","ASC"],["id","ASC"]],
                transaction,
                lock: transaction.LOCK.UPDATE
            })
            const alternativasRecebidas = [...dados.alternativas].sort((a,b)=>(a.ordem ?? 0)-(b.ordem ?? 0))
            if(alternativasRecebidas.length !== alternativasAtuais.length){
                throw new BadRequestException("Não é permitido alterar a quantidade de alternativas")
            }
            if(dados.tipo === "verdadeiro_falso" && alternativasRecebidas.length !== 2){
                throw new BadRequestException("Perguntas de verdadeiro ou falso devem possuir duas alternativas")
            }
            if(dados.tipo === "multipla_escolha" && alternativasRecebidas.length !== 4){
                throw new BadRequestException("Perguntas de múltipla escolha devem possuir quatro alternativas")
            }
            const quantidadeCorretas = alternativasRecebidas.filter(alternativa=>alternativa.correta === true).length
            if(quantidadeCorretas !== 1){
                throw new BadRequestException("A pergunta deve possuir exatamente uma alternativa correta")
            }
            if(!dados.enunciado.trim() || alternativasRecebidas.some(alternativa=>!alternativa.texto.trim())){
                throw new BadRequestException("O enunciado e as alternativas não podem estar vazios")
            }
            await pergunta.update({
                enunciado: dados.enunciado.trim()
            },{ transaction })
            for(let indice=0;indice<alternativasAtuais.length;indice++){
                const alternativaAtual = alternativasAtuais[indice]
                const alternativaRecebida = alternativasRecebidas[indice]
                await alternativaAtual.update({
                    texto: alternativaRecebida.texto.trim(),
                    correta: alternativaRecebida.correta
                },{ transaction })
            }
            return await this.perguntaModel.findByPk(id_pergunta,{
                include: [{ association: "alternativas" }],
                transaction
            })
        })
    }
    async excluir(id_quiz: number, id_pergunta: number, id_usuario: number) {
        await this.verificarPermissaoEdicao(id_quiz, id_usuario)
        const pergunta = await this.perguntaModel.findOne({
            where: {
                id: id_pergunta,
                id_quiz
            }
        })
        if (!pergunta) {
            throw new NotFoundException("Pergunta não encontrada neste quiz")
        }
        await this.perguntaModel.sequelize!.transaction(async transaction=>{
            await this.alternativaModel.destroy({
                where: {
                    id_pergunta
                },
                transaction
            })
            await pergunta.destroy({ transaction })
        })
        return {
            mensagem: "Pergunta excluída com sucesso"
        }
    }
}