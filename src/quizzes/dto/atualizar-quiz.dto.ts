import { PartialType } from "@nestjs/mapped-types"
import { CriarQuizDto } from "./criar-quiz.dto.js"
export class AtualizarQuizDto extends PartialType(CriarQuizDto) {}