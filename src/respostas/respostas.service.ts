import { Injectable, NotFoundException, BadRequestException, ConflictException } from "@nestjs/common"
import { InjectModel } from "@nestjs/sequelize"
import { Partida } from "../models/partida.model.js"
import { Participante } from "../models/participante.model.js"
import { Pergunta } from "../models/pergunta.model.js"
import { Alternativa } from "../models/alternativa.model.js"
import { Resposta } from "../models/resposta.model.js"
import { EnviarRespostaDto } from "./dto/enviar-resposta.dto.js"
import { UnauthorizedException } from "@nestjs/common"
import { createHash } from "crypto"
@Injectable()
export class RespostasService {
    constructor(
        @InjectModel(Partida)
        private partidaModel: typeof Partida,
        @InjectModel(Participante)
        private participanteModel: typeof Participante,
        @InjectModel(Pergunta)
        private perguntaModel: typeof Pergunta,
        @InjectModel(Alternativa)
        private alternativaModel: typeof Alternativa,
        @InjectModel(Resposta)
        private respostaModel: typeof Resposta
    ) {}
    async enviar(partidaId: number, dados: EnviarRespostaDto, token: string) {
        const partida = await this.partidaModel.findByPk(partidaId)
        if (!partida) {
            throw new NotFoundException("Partida não encontrada")
        }
        if (partida.status !== "em_andamento") {
            throw new BadRequestException("Esta partida não está em andamento")
        }
        const participante = await this.participanteModel.findOne({
            where: {
                id: dados.id_participante,
                id_partida: partidaId
            }
        })
        if (!participante) {
            throw new NotFoundException("Participante não encontrado nesta partida")
        }
        if (!token || !/^[a-f0-9]{64}$/.test(token)) {
            throw new UnauthorizedException("Credencial do participante inválida")
        }
        const tokenHash = createHash("sha256").update(token).digest("hex")
        if (!participante.token_hash || participante.token_hash !== tokenHash) {
            throw new UnauthorizedException("Credencial do participante inválida")
        }
        const pergunta = await this.perguntaModel.findOne({
            where: {
                id: dados.id_pergunta,
                id_quiz: partida.id_quiz
            }
        })
        if (!pergunta) {
            throw new NotFoundException("Pergunta não encontrada nesta partida")
        }
        const perguntasOrdenadas = await this.perguntaModel.findAll({
            where: {
                id_quiz: partida.id_quiz
            },
            attributes: ["id"],
            order: [["ordem", "ASC"]]
        })
        const perguntaAtual = perguntasOrdenadas[partida.pergunta_atual]
        if (!perguntaAtual || perguntaAtual.id !== dados.id_pergunta) {
            throw new BadRequestException("Esta pergunta não está disponível na rodada atual")
        }
        const alternativa = await this.alternativaModel.findOne({
            where: {
                id: dados.id_alternativa,
                id_pergunta: pergunta.id
            }
        })
        if (!alternativa) {
            throw new NotFoundException("Alternativa não pertence a esta pergunta")
        }
        const respostaExistente = await this.respostaModel.findOne({
            where: {
                id_participante: participante.id,
                id_pergunta: pergunta.id
            }
        })
        if (respostaExistente) {
            throw new ConflictException("Você já respondeu esta pergunta")
        }
        if (!partida.inicio_rodada) {
            throw new BadRequestException("O horário de início da rodada não foi encontrado")
        }
        const correta = alternativa.correta
        const tempoLimite = pergunta.tempo_limite ?? 30
        const tempoResposta = Math.max(0, Date.now() - new Date(partida.inicio_rodada).getTime())
        if (!Number.isFinite(tempoResposta)) {
            throw new BadRequestException("Horário da rodada inválido")
        }
        if (tempoLimite > 0 && tempoResposta >= tempoLimite * 1000) {
            throw new BadRequestException("O tempo para responder esta pergunta acabou")
        }
        let pontosObtidos = 0
        if (correta) {
            if (tempoLimite > 0) {
                const tempoRestante = Math.max(0, tempoLimite * 1000 - tempoResposta)
                const fatorVelocidade = 0.5 + 0.5 * (tempoRestante / (tempoLimite * 1000))
                pontosObtidos = Math.round(pergunta.pontos * fatorVelocidade)
            } else {
                pontosObtidos = pergunta.pontos
            }
        }
        const resposta = await this.respostaModel.create({
            id_participante: participante.id,
            id_pergunta: pergunta.id,
            id_alternativa: alternativa.id,
            correta,
            pontos_obtidos: pontosObtidos,
            tempo_resposta_ms: tempoResposta,
            data_resposta: new Date()
        } as any)
        await participante.update({
            pontuacao: participante.pontuacao + pontosObtidos
        })
        return {
            mensagem: "Resposta registrada com sucesso",
            correta,
            pontos_obtidos: pontosObtidos,
            pontuacao_total: participante.pontuacao
        }
    }
    async buscarRanking(partidaId: number) {
        const partida = await this.partidaModel.findByPk(partidaId)
        if (!partida) {
            throw new NotFoundException("Partida não encontrada")
        }
        const participantes = await this.participanteModel.findAll({
            where: {
                id_partida: partidaId
            },
            attributes: ["id", "nome_exibicao", "pontuacao"],
            order: [
                ["pontuacao", "DESC"],
                ["data_entrada", "ASC"]
            ]
        })
        return participantes.map((participante, indice) => ({
            posicao: indice + 1,
            id: participante.id,
            nome_exibicao: participante.nome_exibicao,
            pontuacao: participante.pontuacao
        }))
    }
    async buscarMinhasRespostas(partidaId: number, token: string) {
        if (!token || !/^[a-f0-9]{64}$/.test(token)) {
            throw new UnauthorizedException("Credencial do participante inválida")
        }
        const tokenHash = createHash("sha256").update(token).digest("hex")
        const participante = await this.participanteModel.findOne({
            where: {
                id_partida: partidaId,
                token_hash: tokenHash
            }
        })
        if (!participante) {
            throw new UnauthorizedException("Participante não autorizado nesta partida")
        }
        const respostas = await this.respostaModel.findAll({
            where: {
                id_participante: participante.id
            },
            attributes: ["id", "id_pergunta", "id_alternativa", "correta", "pontos_obtidos", "tempo_resposta_ms", "data_resposta"]
        })
        return {
            participante: {
                id: participante.id,
                nome_exibicao: participante.nome_exibicao,
                pontuacao: participante.pontuacao
            },
            respostas
        }
    }
}