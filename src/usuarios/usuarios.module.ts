import { Module } from "@nestjs/common"
import { SequelizeModule } from "@nestjs/sequelize"
import { Usuario } from "../models/usuario.model.js"
import { UsuariosService } from "./usuarios.service.js"
@Module({
    imports: [SequelizeModule.forFeature([Usuario])],
    providers: [UsuariosService],
    exports: [UsuariosService]
})
export class UsuariosModule {}