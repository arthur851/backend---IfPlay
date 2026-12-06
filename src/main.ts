import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module.js"
import { ValidationPipe } from "@nestjs/common"
async function bootstrap() {
    const app = await NestFactory.create(AppModule)
    const origens = process.env.FRONTEND_URL?.split(",").map(origem=>origem.trim()).filter(Boolean) ?? []
    app.enableCors({
        origin: process.env.FRONTEND_URL || "https://if-play-paas.vercel.app/",
        methods: ["GET","POST","PATCH","PUT","DELETE","OPTIONS"],
        allowedHeaders: ["Content-Type","Authorization","x-participante-token"]
    })
    app.setGlobalPrefix("api")
    app.useGlobalPipes(new ValidationPipe({
        whitelist: true,
        transform: true
    }))
    const porta = Number(process.env.PORT ?? 3000)
    await app.listen(porta, "0.0.0.0")
}
bootstrap()