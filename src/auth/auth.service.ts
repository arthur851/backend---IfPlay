import { Injectable, UnauthorizedException, ConflictException } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"
import { UsuariosService } from "../usuarios/usuarios.service.js"
import { CadastroDto } from "./dto/cadastro.dto.js"
import { LoginDto } from "./dto/login.dto.js"
import * as bcrypt from "bcryptjs"
@Injectable()
export class AuthService {
    constructor(
        private usuariosService: UsuariosService,
        private jwtService: JwtService
    ) {}
    async cadastro(dados: CadastroDto) {
        const usuarioExistente = await this.usuariosService.buscarPorEmail(dados.email)
        if (usuarioExistente) {
            throw new ConflictException("E-mail já cadastrado")
        }
        const senhaHash = await bcrypt.hash(dados.senha, 10)
        const usuario = await this.usuariosService.criar({
            nome: dados.nome,
            email: dados.email,
            senha: senhaHash
        })
        const { senha, ...dadosUsuario } = usuario.toJSON()
        return dadosUsuario
    }
    async login(dados: LoginDto) {
        const usuario = await this.usuariosService.buscarPorEmail(dados.email)
        if (!usuario) {
            throw new UnauthorizedException("E-mail ou senha incorretos")
        }
        const senhaValida = await bcrypt.compare(dados.senha, usuario.senha)
        if (!senhaValida) {
            throw new UnauthorizedException("E-mail ou senha incorretos")
        }
        const payload = {
            sub: usuario.id,
            email: usuario.email
        }
        const token = await this.jwtService.signAsync(payload)
        const { senha, ...dadosUsuario } = usuario.toJSON()
        return {
            mensagem: "Login realizado com sucesso",
            token,
            usuario: dadosUsuario
        }
    }
}