import { Injectable, NotFoundException, BadRequestException, ConflictException } from "@nestjs/common"
import { Op } from "sequelize"
import { Usuario } from "../models/usuario.model.js"
import { InjectModel } from "@nestjs/sequelize"
import { Resposta } from "../models/resposta.model.js"
import { Partida } from "../models/partida.model.js"
import { Participante } from "../models/participante.model.js"
import { Quiz } from "../models/quiz.model.js"
import { CriarPartidaDto } from "./dto/criar-partida.dto.js"
import { EntrarPartidaDto } from "./dto/entrar-partida.dto.js"
import { Pergunta } from "../models/pergunta.model.js"
import { Alternativa } from "../models/alternativa.model.js"
import { createHash, randomBytes } from "crypto"
@Injectable()
export class PartidasService {
    constructor(
        @InjectModel(Partida)
        private partidaModel: typeof Partida,
        @InjectModel(Participante)
        private participanteModel: typeof Participante,
        @InjectModel(Quiz)
        private quizModel: typeof Quiz,
        @InjectModel(Usuario)
        private usuarioModel: typeof Usuario,
        @InjectModel(Resposta)
        private respostaModel: typeof Resposta
    ) {}
    async criar(dados: CriarPartidaDto, id_usuario: number) {
        return await this.partidaModel.sequelize!.transaction(async transaction=>{
            const usuario = await this.usuarioModel.findByPk(id_usuario,{
                transaction,
                lock: transaction.LOCK.UPDATE
            })
            if(!usuario){
                throw new NotFoundException("Usuário não encontrado")
            }
            const partidaAtiva = await this.partidaModel.findOne({
                where: {
                    id_anfitriao: id_usuario,
                    status: { [Op.in]: ["aguardando","em_andamento"] }
                },
                order: [["id","DESC"]],
                transaction
            })
            if(partidaAtiva){
                throw new ConflictException("Você já possui uma partida ativa. Retome ou finalize essa partida antes de criar outra.")
            }
            const quiz = await this.quizModel.findOne({
                where: {
                    id: dados.id_quiz,
                    id_usuario
                },
                transaction
            })
            if(!quiz){
                throw new NotFoundException("Quiz não encontrado")
            }
            let codigo = randomBytes(3).toString("hex").toUpperCase()
            while(await this.partidaModel.findOne({
                where: { codigo },
                transaction
            })){
                codigo = randomBytes(3).toString("hex").toUpperCase()
            }
            return await this.partidaModel.create({
                id_quiz: quiz.id,
                id_anfitriao: id_usuario,
                codigo,
                status: "aguardando"
            } as any,{transaction})
        })
    }
    async buscarAtiva(id_usuario: number) {
        const partida = await this.partidaModel.findOne({
            where: {
                id_anfitriao: id_usuario,
                status: { [Op.in]: ["aguardando","em_andamento"] }
            },
            attributes: ["id","id_quiz","codigo","status","pergunta_atual"],
            order: [["id","DESC"]]
        })
        return partida
    }
    async entrar(dados: EntrarPartidaDto) {
        const partida = await this.partidaModel.findOne({
            where: {
                codigo: dados.codigo.toUpperCase()
            }
        })
        if (!partida) {
            throw new NotFoundException("Sala não encontrada")
        }
        if (partida.status !== "aguardando") {
            throw new BadRequestException("Esta partida não está aceitando participantes")
        }
        const token = randomBytes(32).toString("hex")
        const tokenHash = createHash("sha256").update(token).digest("hex")
        const participante = await this.participanteModel.create({
            id_partida: partida.id,
            id_usuario: null,
            nome_exibicao: dados.nome_exibicao,
            pontuacao: 0,
            token_hash: tokenHash
        } as any)
        return {
            mensagem: "Entrada na partida realizada com sucesso",
            participante: {
                id: participante.id,
                id_partida: participante.id_partida,
                nome_exibicao: participante.nome_exibicao,
                pontuacao: participante.pontuacao
            },
            token_participante: token
        }
        }
    async buscarPorId(id: number) {
        const partida = await this.partidaModel.findByPk(id, {
            attributes: ["id", "id_quiz", "codigo", "status", "pergunta_atual", "inicio_rodada", "data_inicio", "data_fim"],
            include: [
                {
                    association: "participantes",
                    attributes: ["id", "nome_exibicao", "pontuacao", "posicao", "data_entrada"]
                },
                {
                    association: "quiz",
                    attributes: ["id", "titulo", "descricao", "categoria"],
                    include: [
                        {
                            association: "perguntas",
                            attributes: ["id", "enunciado", "tipo", "pontos", "tempo_limite", "ordem"],
                            include: [
                                {
                                    association: "alternativas",
                                    attributes: ["id", "texto", "ordem"]
                                }
                            ]
                        }
                    ]
                }
            ],
            order: [
                [{ model: Quiz, as: "quiz" }, { model: Pergunta, as: "perguntas" }, "ordem", "ASC"],
                [{ model: Quiz, as: "quiz" }, { model: Pergunta, as: "perguntas" }, { model: Alternativa, as: "alternativas" }, "ordem", "ASC"]
            ]
        })
        
        if(!partida){
            throw new NotFoundException("Partida não encontrada")
        }
        if(partida.status !== "em_andamento"){
            return partida
        }
        const progresso = await this.obterProgressoRodada(partida)
        return {
            ...partida.toJSON(),
            progresso_rodada: progresso
        }
    }
    async iniciar(id: number, id_usuario: number) {
        const partida = await this.partidaModel.findOne({
            where: {
                id,
                id_anfitriao: id_usuario
            }
        })
        if (!partida) {
            throw new NotFoundException("Partida não encontrada")
        }
        if (partida.status !== "aguardando") {
            throw new BadRequestException("Esta partida não pode ser iniciada")
        }
        const agora = new Date()
        await partida.update({
            status: "em_andamento",
            pergunta_atual: 0,
            data_inicio: agora,
            inicio_rodada: agora
        })
        return partida
    }
    async obterProgressoRodada(partida: Partida) {
        const perguntas = await Pergunta.findAll({
            where: { id_quiz: partida.id_quiz },
            attributes: ["id","tempo_limite"],
            order: [["ordem","ASC"],["id","ASC"]]
        })
        const pergunta = perguntas[partida.pergunta_atual]
        if(!pergunta){
            throw new BadRequestException("Pergunta atual não encontrada")
        }
        const participantes = await this.participanteModel.findAll({
            where: { id_partida: partida.id },
            attributes: ["id"]
        })
        const ids = participantes.map(participante=>participante.id)
        const totalParticipantes = ids.length
        const totalRespostas = ids.length ? await this.respostaModel.count({
            where: {
                id_participante: { [Op.in]: ids },
                id_pergunta: pergunta.id
            },
            distinct: true,
            col: "id_participante"
        }) : 0
        const tempoLimite = Number(pergunta.tempo_limite ?? 30)
        const inicio = partida.inicio_rodada ? new Date(partida.inicio_rodada).getTime() : NaN
        const tempoEsgotado = Number.isFinite(inicio) && tempoLimite > 0 && Date.now() >= inicio + tempoLimite * 1000
        const todosResponderam = totalParticipantes > 0 && totalRespostas >= totalParticipantes
        return {
            perguntaId: pergunta.id,
            totalParticipantes,
            totalRespostas,
            pendentes: Math.max(0,totalParticipantes-totalRespostas),
            todosResponderam,
            tempoEsgotado,
            podeAvancar: totalParticipantes > 0 && (todosResponderam || tempoEsgotado)
        }
    }
    async avancarPergunta(id: number, id_usuario: number) {
        const partida = await this.partidaModel.findOne({
            where: {
                id,
                id_anfitriao: id_usuario
            }
        })
        if(!partida){
            throw new NotFoundException("Partida não encontrada")
        }
        if(partida.status !== "em_andamento"){
            throw new BadRequestException("Esta partida não está em andamento")
        }
        const totalPerguntas = await Pergunta.count({
            where: {
                id_quiz: partida.id_quiz
            }
        })
        if(partida.pergunta_atual + 1 >= totalPerguntas){
            throw new BadRequestException("Não existem mais perguntas. Encerre a partida.")
        }
        
        const progresso = await this.obterProgressoRodada(partida)
        if(!progresso.podeAvancar){
            throw new ConflictException(
                `Aguarde as respostas dos participantes. ${progresso.totalRespostas}/${progresso.totalParticipantes} responderam.`
            )
        }
        await partida.update({
            pergunta_atual: partida.pergunta_atual + 1,
            inicio_rodada: new Date()
        })
        return partida
    }async encerrar(id: number, id_usuario: number) {
        const partida = await this.partidaModel.findOne({
            where: {
                id,
                id_anfitriao: id_usuario
            }
        })
        if (!partida) {
            throw new NotFoundException("Partida não encontrada")
        }
        if (partida.status !== "em_andamento") {
            throw new BadRequestException("Esta partida não pode ser encerrada")
        }
        const progresso = await this.obterProgressoRodada(partida)
        if(!progresso.podeAvancar){
            throw new ConflictException(
                `Aguarde as respostas dos participantes. ${progresso.totalRespostas}/${progresso.totalParticipantes} responderam.`
            )
        }
        const participantes = await this.participanteModel.findAll({
            where: {
                id_partida: id
            },
            order: [
                ["pontuacao", "DESC"],
                ["data_entrada", "ASC"]
            ]
        })
        for (let i = 0; i < participantes.length; i++) {
            await participantes[i].update({
                posicao: i + 1
            })
        }
        await partida.update({
            status: "finalizada",
            data_fim: new Date()
        })
        return {
            mensagem: "Partida encerrada com sucesso",
            partida,
            ranking: participantes.map((participante, indice) => ({
                posicao: indice + 1,
                id: participante.id,
                nome_exibicao: participante.nome_exibicao,
                pontuacao: participante.pontuacao
            }))
        }
    }
    async buscarResultado(id: number) {
        const partida = await this.partidaModel.findByPk(id, {
            include: [
                { association: "quiz" },
                { association: "participantes" }
            ]
        })
        if (!partida) {
            throw new NotFoundException("Partida não encontrada")
        }
        if (partida.status !== "finalizada") {
            throw new BadRequestException("O resultado final ainda não está disponível")
        }
        const quiz = await this.quizModel.findByPk(partida.id_quiz, {
            attributes: ["id", "titulo", "descricao", "categoria"]
        })
        const participantes = await this.participanteModel.findAll({
            where: {
                id_partida: id
            },
            attributes: ["id", "nome_exibicao", "pontuacao", "posicao"],
            order: [
                ["posicao", "ASC"]
            ]
        })
        return {
            partida: {
                id: partida.id,
                codigo: partida.codigo,
                status: partida.status,
                data_inicio: partida.data_inicio,
                data_fim: partida.data_fim
            },
            quiz,
            ranking: participantes
        }
    }
}