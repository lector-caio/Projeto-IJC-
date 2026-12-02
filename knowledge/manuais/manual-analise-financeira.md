---
title: Manual Análise financeira
source: Manuais para clientes/Manuais novos/MANUAL DE UTILIZAÇÃO - Análise financeira.docx
perfil: Administrador
updated: 
---

# MANUAL DE UTILIZAÇÃO

# Análise financeira
(testes)

# Análise financeira
A etapa de Análise Financeira é uma funcionalidade utilizada quando a matrícula necessita de revisão antes de seguir para a etapa de pagamento. Essa etapa permite que o setor financeiro aplique cupons de desconto, revise valores ou realize ajustes antes que o aluno finalize a compra. Após a inscrição em um treinamento com aprovação de gestor, em vez de aprovar o usuário, é necessário encaminhar para análise financeira pelo botão informado:
O gestor poderá definir se a matrícula seguirá diretamente para Aguardando Pagamento ou se será enviada para Análise Financeira. Quando o gestor seleciona essa opção, o usuário é encaminhado para relatórios/compras para a aprovação ou recusa da análise.
Ao ser enviada para análise, a matrícula passa a ser exibida apenas na aba de Relatórios/compras, onde somente usuários com permissão podem visualizar e manipular as informações.

## Cupom para Administradores

## 1. Fluxo Geral

### 1. Disponibilização de Treinamento na Vitrine
O treinamento é publicado na vitrine para que usuários possam visualizá-lo e realizar a inscrição ou compra.

### 2. Tentativa de Inscrição / Comprar pelo Usuário
Ao clicar em “Comprar”, podem ocorrer três cenários distintos:
- A – Envio de documentos para validação
- B – Envio direto de solicitação de inscrição
- C – Geração de boleto para compra
Após o envio, o usuário permanece com o status “Aguardando aprovação”, aguardando a validação do gestor.

### 3. Validação de Documentação pelo Gestor
O gestor é notificado via sistema sobre novos documentos enviados.
 Ele deve acessar a solicitação para aprovar ou recusar o arquivo.
Mesmo após a aprovação, o usuário permanece como “Aguardando aprovação”, e passa a aparecer em:
- Processo de Seleção
- Solicitações de Matrículas

### 4. Direcionamento para Análise Financeira
Na aba Solicitações de Matrícula, o gestor pode enviar o usuário para Análise Financeira.
Após o envio:
- O registro é movimentado para o Relatório de Compras.
- O usuário deixa de aparecer na aba de Solicitações de Matrícula.

## Fluxo da Análise Financeira
- Envio para Análise Financeira
 Ao selecionar essa opção:
- O status da compra é atualizado para Análise Financeira
- Revisar Pagamentos – Modal
 
No modal apresentado, todas as compras com status Análise Financeira exibirão o botão Revisar Pagamentos.


 Essa ação permite:
- Aplicar cupom de desconto
- Ajustar data de emissão
- Alterar data de vencimento
- Finalizar a análise e liberar para pagamento
- Cancelar a análise e voltar para aprovação
- Aprovação da Análise Financeira

 Após a revisão:
- O gestor aplica o cupom (quando houver)
- Atualiza valores
- E libera a matrícula para o status Efetuar Pagamento
- Informações apresentadas no modal
Aluno: Exibe o nome do aluno vinculado à matrícula analisada.
Treinamento: Mostra o nome do treinamento no qual o aluno está inscrito.
Turma: Identifica a turma associada ao treinamento.
Status: Indica o status atual da matrícula no fluxo financeiro.
Valor da parcela original: Exibe o valor base de cada parcela antes de descontos ou alterações.
Número de parcelas: Mostra o total de parcelas geradas para o pagamento.
Valor total original: Apresenta o valor total do treinamento antes de qualquer desconto.
Valor da parcela com desconto: Exibe o valor atualizado da parcela caso exista algum desconto aplicado.
Valor total com desconto: Mostra o valor total final do treinamento considerando descontos.
Cupom aplicado na compra: Indica se existe um cupom vinculado à matrícula.
- Caso exista, mostra o identificador do cupom.
- Caso deseje alterar o cupom manualmente, o botão "Alterar" fica disponível ao lado.
- O cupom não é acumulativo
A tabela apresenta o detalhamento de cada parcela gerada:
Parcelas: Número sequencial da parcela.
Emitido:Indica se o boleto já foi emitido, sendo sim ou não.
Valor: Mostra o valor da parcela correspondente.
Data de emissão: Data em que a parcela foi gerada no sistema.
Data de vencimento: Indica o vencimento atual da parcela.
Cupom: Exibe se há algum desconto aplicado diretamente na parcela. Caso o boleto já tenha sido emitido, é possível alterar o seu cupom.
Situação: Apresenta o status da parcela, como:
- Normal
- Emissão do Boleto pelo Aluno
 Com a análise concluída, o aluno pode:
- Emitir o boleto
- Retornar às informações pelo botão Continuar Compra, caso saia da tela

### Criação e Configuração de Cupons

### A funcionalidade de Cupons permite que administradores e gestores financeiros apliquem descontos controlados em treinamentos e trilhas, garantindo flexibilidade comercial e rastreabilidade financeira.

### Os cupons podem ser criados previamente no sistema e aplicados manualmente durante a etapa de Análise Financeira, respeitando as regras de validade, não cumulatividade e escopo definido.

### Fluxo de Criação de Cupom

### O administrador deve acessar o menu financeiro da plataforma e realizar o cadastro do cupom informando os seguintes parâmetros:

### Nome

### Valor do desconto e tipo de desconto (valor fixo ou percentual)

### Identificador do cupom (código único)

### Quantidade máxima de utilização (quando aplicável)

### Data de início de validade

### Data de término de validade

### Compra mínima (Valor mínimo do treinamento ou trilha para aplicação do cupom)

### Escopo de aplicação (treinamentos, trilhas ou ambos)

### Após a criação, o cupom passa a ficar disponível para aplicação manual durante a Análise Financeira.

### Aplicação de Cupom na Análise Financeira

### Durante a etapa de Análise Financeira, ao acessar o modal de Revisar Pagamentos, o usuário com permissão poderá:

### Visualizar se existe cupom previamente aplicado à matrícula

### Aplicar um cupom manualmente

### Alterar um cupom já aplicado, quando permitido

### Visualizar imediatamente o impacto do desconto nos valores de parcela e total

### O sistema recalcula automaticamente:

### Valor da parcela com desconto

### Valor total com desconto

### Detalhamento das parcelas afetadas

### O cupom não é acumulativo. Caso um novo cupom seja aplicado, o anterior é automaticamente substituído.

### Regras e Restrições de Cupons

### Cupons só podem ser aplicados por usuários com permissão financeira

### Cupons fora do período de validade não podem ser utilizados

### Caso o boleto já tenha sido emitido, o cupom poderá ser alterado apenas se o sistema permitir reemissão

### Todas as aplicações e alterações de cupom ficam registradas para auditoria e relatórios

### Impacto no Fluxo do Aluno

### Após a liberação da Análise Financeira com cupom aplicado:

### O aluno visualiza os valores já ajustados diretamente em “Minhas compras”

### O botão “Efetuar Pagamento” ou “Continuar Compra” reflete o novo valor

### O boleto gerado considera o desconto aplicado

### O status financeiro segue normalmente o fluxo de pagamento
