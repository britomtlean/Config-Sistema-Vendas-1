import express from 'express' //framework para ter acesso a rotas
import cors from 'cors' //middleware
import { PrismaClient } from '@prisma/client'; //biblioteca para acessar o banco de dados

import bcrypt from 'bcrypt' //biblioteca para criptografar senhas
import jwt from 'jsonwebtoken' //biblioteca para gerar um token de acesso

import fileUpload from 'express-fileupload'; //biblioteca para receber arquivos de midia
import path from 'path';
import { dirname } from 'path';
import { fileURLToPath } from 'url';


import privateRoute from './routes/privt.js'
import auth from './middleWares/auth.js'

/*************************************************************************************************** */

export const app = express();
const prisma = new PrismaClient();

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

app.use(express.json());
app.use(cors());
app.use(fileUpload())
app.use('/imagens', express.static(path.join(__dirname, 'imagens')));


//acessar rotas externas com middleware
app.use('/private', auth, privateRoute)


//Accesar variável em .env
const JWT_SECRET = process.env.JWT_SECRET

//teste servidor

app.get('/', async (req, res) => {

  res.send('<header style="height: 80px; width: 100vw; display: flex; align-items: center; justify-content: center"><h1 style="font-family: sans-serif; font-size: 40px; font-weight: 300;">Online</h1></header><script> document.querySelector("body").style.background = "#12002eff"; document.querySelector("body").style.color = "#00ff37ff"; document.querySelector("body").style.overflow = "hidden"; </script>')

})

// Iniciar o servidor
app.listen(3000, () => {
  console.log('🚀 Servidor rodando em http://localhost:3000');
});


/********************************FUNCIONARIOS********************************************* */

// GET
app.get('/funcionarios', async (req, res) => {
  let funcionarios = [];
  funcionarios = await prisma.funcionarios.findMany();
  res.status(202).json(funcionarios);
});

// POST
app.post('/funcionarios', async (req, res) => {

  try {

    const novoFuncionario = await prisma.funcionarios.create({
      data: {
        nome_funcionarios: req.body.nome,
        cpf_funcionarios: req.body.cpf,
        contato_funcionarios: req.body.contato,
        cargo_funcionarios: req.body.cargo
      }
    })

    //resposta do servidor para o usuário (res)
    res.status(201).json(novoFuncionario)
  } catch (error) {
    console.error('Erro ao criar funcionário:', error);
    res.status(500).json({ erro: 'Erro ao cadastrar funcionário.' });
  }
})


/********************************PRODUTOS********************************************* */


app.get('/produtos', async (req, res) => {
  try {
    let produtos = await prisma.produtos.findMany();
    res.status(200).json(produtos);
  } catch (err) {
    console.log(err)
    res.status(500).json({ message: err })
  }
});

// ⬇️ ROTA DE CADASTRO COM IMAGEM
app.post('/produtos', async (req, res) => {
  try {
    console.log('objeto recebido:',req.body)
    console.log('🧾 Arquivos recebidos:', req.files);

    // Valida se a imagem foi enviada
    if (!req.files || !req.files.imagem) {
      return res.status(400).json({ erro: 'Imagem é obrigatória.' });
    }

    //atribuindo atributos via body
    const { produto, descricao, valor, estoque } = req.body

    //atribuindo arquivo via files
    const imagem = req.files.imagem;

    // Modifica o nome da imagem
    const nomeImagem = Date.now() + '-' + imagem.name;

    //transfere para pasta desejada
    await imagem.mv(__dirname + '/imagens/' + nomeImagem)

    // Salva no banco de dados via Prisma
    const novoProduto = await prisma.produtos.create({
      data: {
        produto_produtos: produto,
        descricao_produtos: descricao,
        valor_produtos: parseFloat(valor.replace(',','.')),
        estoque_produtos: parseInt(estoque),
        imagem_produtos: nomeImagem
      }
    });
    console.log('produto cadastrado!')
    res.status(201).json({ message: 'Produto cadastrado com sucesso' });

  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({message: 'Erro ao cadastrar'});
  }
});

// Atualizar cliente pelo id
app.put('/produtos/:id', async (req, res) => {
  const id = Number(req.params.id)

  const { produto, descricao, valor, estoque } = req.body

  try {
    const updateProduto = await prisma.produtos.update({
      where: { id_produtos: id },
      data: {
        produto_produtos: produto,
        descricao_produtos: descricao,
        valor_produtos: parseFloat(valor),
        estoque_produtos: parseInt(estoque)
      }
    });

    console.log("atualização bem sucedida", updateProduto)
    res.status(201).json(updateProduto);
  } catch (error) {
    console.log('erro ao atualizar')
    res.status(400).json({ error });

  }
});

//rota que deleta através do id como parametro
app.delete('/produtos/:id', async (req, res) => {
  const id = Number(req.params.id)

  try {
    await prisma.produtos.delete({
      where: { id_produtos: id },
    });

    console.log("produto removido")
    res.status(201).json({ message: 'produto removido com sucesso' });
  } catch (error) {
    console.log('erro excluir')
    res.status(400).json({ error });

  }
});



/****************************************CADASTROS************************************************* */
//GET
app.get('/cadastros', async (req, res) => {
  try {
    const usuarios = await prisma.usuarios.findMany()
    res.status(201).json(usuarios)
  } catch (err) {
    res.status(500).json({ messsage: "Erro ao cadastrar", err })
  }

})

//POST
app.post('/cadastros', async (req, res) => {
  try {
    const salt = await bcrypt.genSalt(10)
    const hashSenha = await bcrypt.hash(req.body.senha, salt)

    const cadastro = await prisma.usuarios.create({
      data: {
        nome: req.body.nome,
        cpf: req.body.cpf,
        senha: hashSenha
      }
    })
    res.status(201).json(cadastro)
  } catch (error) {
    console.error("Erro ao cadastrar", error);
    res.status(500).json(error)
  }
})


/*******************************************LOGIN******************************************** */

app.post('/login', async (req, res) => {

  try {
    //Busca o usuario com base no cpf
    const userLogin = await req.body
    const user = await prisma.usuarios.findUnique({
      where: {
        cpf: userLogin.cpf
      }
    })

    //verifica se o usuario existe com base no cpf
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado' })
    }

    //verifica se a senha enviada confere com a senha armazenada no BD
    const isMatch = await bcrypt.compare(userLogin.senha, user.senha)
    if (!isMatch) {
      return res.status(400).json({ message: 'Senha incorreta' })
    }

    //Gerar TOKEN JWT
    //                             id          Token         Tempo
    if (user && isMatch) {
      const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '100m' })
      res.status(200).json(token, user)
    }
  } catch (err) {
    res.status(500).json(err)
  }
})