import { Body, Controller, Post } from "@nestjs/common"
import { AuthService } from "./auth.service.js"
import { CadastroDto } from "./dto/cadastro.dto.js"
import { LoginDto } from "./dto/login.dto.js"
@Controller("auth")
export class AuthController {
    constructor(private authService: AuthService) {}
    @Post("cadastro")
    cadastro(@Body() dados: CadastroDto) {
        return this.authService.cadastro(dados)
    }
    @Post("login")
    login(@Body() dados: LoginDto) {
        return this.authService.login(dados)
    }
}