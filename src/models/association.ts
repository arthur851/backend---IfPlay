import { Usuario } from "./usuario.model.js"
import { Quiz } from "./quiz.model.js"
import { Pergunta } from "./pergunta.model.js"
import { Alternativa } from "./alternativa.model.js"
import { Partida } from "./partida.model.js"
import { Participante } from "./participante.model.js"
import { Resposta } from "./resposta.model.js"
export const configureAssociations = () => {
    Usuario.hasMany(Quiz, { foreignKey: "id_usuario", as: "quizzes" })
    Quiz.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario" })
    Quiz.hasMany(Pergunta, { foreignKey: "id_quiz", as: "perguntas" })
    Pergunta.belongsTo(Quiz, { foreignKey: "id_quiz", as: "quiz" })
    Pergunta.hasMany(Alternativa, { foreignKey: "id_pergunta", as: "alternativas" })
    Alternativa.belongsTo(Pergunta, { foreignKey: "id_pergunta", as: "pergunta" })
    Quiz.hasMany(Partida, { foreignKey: "id_quiz", as: "partidas" })
    Partida.belongsTo(Quiz, { foreignKey: "id_quiz", as: "quiz" })
    Usuario.hasMany(Partida, { foreignKey: "id_anfitriao", as: "partidasCriadas" })
    Partida.belongsTo(Usuario, { foreignKey: "id_anfitriao", as: "anfitriao" })
    Partida.hasMany(Participante, { foreignKey: "id_partida", as: "participantes" })
    Participante.belongsTo(Partida, { foreignKey: "id_partida", as: "partida" })
    Usuario.hasMany(Participante, { foreignKey: "id_usuario", as: "participacoes" })
    Participante.belongsTo(Usuario, { foreignKey: "id_usuario", as: "usuario" })
    Participante.hasMany(Resposta, { foreignKey: "id_participante", as: "respostas" })
    Resposta.belongsTo(Participante, { foreignKey: "id_participante", as: "participante" })
    Pergunta.hasMany(Resposta, { foreignKey: "id_pergunta", as: "respostas" })
    Resposta.belongsTo(Pergunta, { foreignKey: "id_pergunta", as: "pergunta" })
    Alternativa.hasMany(Resposta, { foreignKey: "id_alternativa", as: "respostas" })
    Resposta.belongsTo(Alternativa, { foreignKey: "id_alternativa", as: "alternativa" })
}