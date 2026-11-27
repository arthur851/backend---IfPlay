import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module.js"
import { ValidationPipe } from "@nestjs/common"
async function bootstrap() {
    const app = await NestFactory.create(AppModule)
    const origens = process.env.FRONTEND_URL?.split(",").map(origem=>origem.trim()).filter(Boolean) ?? []
    app.enableCors({
        origin: origens.length > 0 ? origens : ["http://localhost:5173"]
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