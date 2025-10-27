import express from 'express'
import { PrismaClient } from '@prisma/client';

const router = express.Router()
const prisma = new PrismaClient();

//Rota privada

router.post('/usuarios', async (req, res) => {
    try {
        //realiza o select através do cpf do usuário
        const user = await prisma.usuarios.findUnique({
            where: {
                cpf: req.body.cpf
            }
        })
        //envia o usuário retornado
        res.status(201).json(user)
    } catch (err) {
        console.log(err)
        res.status(500).json({ message: 'Falha no servidor' })
    }
})

export default router