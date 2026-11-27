import { Injectable, OnModuleInit } from "@nestjs/common"
import { InjectConnection } from "@nestjs/sequelize"
import { Sequelize } from "sequelize-typescript"
import { configureAssociations } from "../models/association.js"
@Injectable()
export class DatabaseAssociations implements OnModuleInit {
    constructor(@InjectConnection() private sequelize: Sequelize) {}
    onModuleInit() {
        configureAssociations()
    }
}