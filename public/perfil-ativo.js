/* Troca de perfil das páginas estáticas (minha-area, social e menu mobile).
 * Mesma regra de src/lib/perfilAtivo.ts: grava o perfil e leva a pessoa à tela dele. */
(function () {
  var CHAVE = 'lector_perfil_ativo', EVENTO = 'lector-perfil-ativo', K_USUARIO = 'ijc-usuario-v1', K_JORNADA = 'ijc-jornada-perfil-v1';
  var PERFIS = [
    { id: 'aluno', label: 'Aluno', sub: 'Lector' },
    { id: 'administrador', label: 'Administrador', sub: 'Lector' },
    { id: 'cuidador', label: 'Cuidador', sub: 'IJC · Jornada TEA' },
    { id: 'multiplicador', label: 'Multiplicador', sub: 'IJC · Jornada TEA' },
    { id: 'supervisor', label: 'Supervisor', sub: 'IJC · Jornada TEA' },
    { id: 'avaliador', label: 'Avaliador', sub: 'IJC · Jornada TEA' }
  ];
  var NOMES = { supervisor: 'Alex', multiplicador: 'Guilherme', avaliador: 'Lucas' };
  var JORNADA = { cuidador: 'familia', multiplicador: 'multiplicadora', avaliador: 'avaliador', supervisor: 'supervisor' };

  function ler() {
    try { var v = localStorage.getItem(CHAVE); return PERFIS.some(function (p) { return p.id === v; }) ? v : 'aluno'; } catch (e) { return 'aluno'; }
  }
  function janela() {
    try { return window.top && window.top.location.origin === window.location.origin ? window.top : window; } catch (e) { return window; }
  }
  function selecionar(id) {
    try {
      localStorage.setItem(CHAVE, id);
      if (JORNADA[id]) {
        localStorage.setItem(K_JORNADA, JORNADA[id]);
        var u = JSON.parse(localStorage.getItem(K_USUARIO) || 'null');
        var p = PERFIS.filter(function (x) { return x.id === id; })[0];
        localStorage.setItem(K_USUARIO, JSON.stringify({ login: (u && u.login) || id + '@teste.com', nome: NOMES[id] || ((u && u.perfil !== id) ? 'Cuidador' : (u && u.nome)) || p.label, perfil: id }));
      }
    } catch (e) { /* sem armazenamento */ }
    try { window.dispatchEvent(new CustomEvent(EVENTO, { detail: id })); } catch (e) {}
    var w = janela(), caminho = w.location.pathname, noAdmin = caminho.indexOf('/admin') === 0;
    var destino = null;
    if (id === 'administrador') destino = noAdmin ? '#vitrines' : '/admin.html#vitrines';
    else if (id === 'multiplicador' || id === 'avaliador' || id === 'supervisor') destino = noAdmin ? '#trilhas' : '/admin.html#trilhas';
    else if (id === 'cuidador') destino = caminho.indexOf('/ijc') === 0 ? null : '/ijc/semana/0';
    else if (noAdmin || caminho.indexOf('/ijc') === 0) destino = '/?tab=Explorar';
    if (!destino) return false;
    if (destino.charAt(0) === '#') { w.location.hash = destino; return false; }
    w.location.href = destino;
    return true;
  }
  window.LectorPerfil = { PERFIS: PERFIS, ler: ler, selecionar: selecionar };
})();
