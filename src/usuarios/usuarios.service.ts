import { Injectable, NotFoundException } from "@nestjs/common"
import { InjectModel } from "@nestjs/sequelize"
import { Usuario } from "../models/usuario.model.js"
@Injectable()
export class UsuariosService {
    constructor(
        @InjectModel(Usuario)
        private usuarioModel: typeof Usuario
    ) {}
    async buscarTodos() {
        return await this.usuarioModel.findAll({
            attributes: { exclude: ["senha"] }
        })
    }
    async buscarPorId(id: number) {
        const usuario = await this.usuarioModel.findByPk(id, {
            attributes: { exclude: ["senha"] }
        })
        if (!usuario) {
            throw new NotFoundException("Usuário não encontrado")
        }
        return usuario
    }
    async buscarPorEmail(email: string) {
        return await this.usuarioModel.findOne({
            where: { email }
        })
    }
    async criar(dados: Partial<Usuario>) {
        return await this.usuarioModel.create(dados as any)
    }
}