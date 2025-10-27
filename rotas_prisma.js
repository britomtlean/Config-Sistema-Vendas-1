//retorna dados ao acessar a rota
app.get('/clientes', async (req, res) => {
  try {
    //receber select *from do bd
    const clientes = await prisma.cliente.findMany();

    //envio para o front-end via json
    res.status(200).json(clientes);
  } catch (error) {
    res.status(500).json({ error: 'Erro ao buscar clientes' });
  }
});
/************************************************************************************ */

//retornar dados através de um parametro
router.post('/usuarios', async (req, res) => {
  try {
    //realiza o select através do cpf do usuário
    const user = await prisma.usuarios.findUnique({
      where: {
        cpf: req.body.cpf
      }
    })
    //envia o usuário retornado
    res.status(200).json(user)
  } catch (err) {
    console.log(err)
    res.status(500).json({ messagr: 'Falha no servidor' })
  }
})
/******************************************************************************* */

//criar cadastro simples numa tabela
app.post('/clientes', async (req, res) => {

  //dados recebidos através do body
  const { nome, email, telefone, endereco } = req.body;

  try {
    //realiza o insert na tabela
    const novoCliente = await prisma.cliente.create({
      data: { nome, email, telefone, endereco }
    });
    //resposta do servidor em json
    res.status(201).json(novoCliente);
  } catch (error) {
    res.status(400).json({ error: 'Erro ao criar cliente', detalhes: error.message });
  }
});
/********************************************************************************************** */

// ⬇️ ROTA DE CADASTRO COM IMAGEM
app.post('/produtos', async (req, res) => {
  try {
    // Valida se a imagem foi enviada
    if (!req.files || !req.files.imagem) {
      return res.status(400).json({ erro: 'Imagem é obrigatória.' });
    }


    //recebendo atributos via body
    const { produto, descricao, valor, estoque } = req.body

    //Recebendo arquivo via files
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
        valor_produtos: valor,
        estoque_produtos: estoque,
        imagem_produtos: nomeImagem
      }
    });

    res.status(201).json(novoProduto);
    console.log('🧾 Arquivos recebidos:', req.files);

  } catch (error) {
    console.error('Erro ao criar produto:', error);
    res.status(500).json({ erro: 'Erro ao cadastrar produto.' });
  }
});
/******************************************************************************* */


//rota que atualiza o registro através do id como parametro
app.put('/produtos/:id', async (req, res) => {
  const id = Number(req.params.id)
 
  const { produto, descricao, valor, estoque } = req.body

  try {
    const updateProduto = await prisma.produtos.update({
      where: { id_produtos: id },
      data: {
        produto_produtos: produto,
        descricao_produtos: descricao,
        valor_produtos: valor,
        estoque_produtos: estoque
      }
    });

    console.log("atualização bem sucedida",updateProduto)
    res.status(201).json(updateProduto);
  } catch (error) {
    console.log('erro ao atualizar')
    res.status(400).json({error});
    
  }
});
/************************************************************************************8 */

//rota que deleta através do id como parametro
app.delete('/produtos/:id', async (req, res) => {
  const id = Number(req.params.id)

  try {
    await prisma.produtos.delete({
      where: { id_produtos: id },
    });

    console.log("produto removido")
    res.status(201).json({message: 'produto removido com sucesso'});
  } catch (error) {
    console.log('erro excluir')
    res.status(400).json({error});
    
  }
});