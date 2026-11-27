import { api } from "./api"
export const cadastrar = async (dados) => {
    return await api("/auth/cadastro", {
        method: "POST",
        body: JSON.stringify(dados)
    })
}
export const login = async (dados) => {
    return await api("/auth/login", {
        method: "POST",
        body: JSON.stringify(dados)
    })
}