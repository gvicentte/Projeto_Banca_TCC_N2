import { useCallback, useEffect, useState } from 'react';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Modal from '../components/Modal';
import PageHeader from '../components/PageHeader';
import Table, { type Column } from '../components/Table';
import TextArea from '../components/TextArea';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { notificacaoService } from '../services/notificacaoService';
import { professorService } from '../services/professorService';
import { tccService } from '../services/tccService';
import { usuarioService } from '../services/usuarioService';
import {
  formatarDataHora,
  formatarTamanho,
  varianteStatusArquivo,
  varianteStatusTcc,
} from '../utils/formatadores';

interface VersaoOrientando extends ArquivoTcc {
  tcc: Tcc;
  alunoNome: string;
  alunoUsuarioId: number;
}

type Decisao = 'APROVAR' | 'REJEITAR';

export default function AprovacaoPdf() {
  const { user } = useAuth();

  const [versoes, setVersoes] = useState<VersaoOrientando[]>([]);
  const [somentePendentes, setSomentePendentes] = useState(true);
  const [carregando, setCarregando] = useState(true);
  const [ehProfessor, setEhProfessor] = useState(true);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const [selecionada, setSelecionada] = useState<VersaoOrientando | null>(null);
  const [decisao, setDecisao] = useState<Decisao>('APROVAR');
  const [parecer, setParecer] = useState('');
  const [erroParecer, setErroParecer] = useState<string | undefined>();
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    if (!user) return;
    setCarregando(true);
    try {
      const professor = await professorService.buscarPorUsuarioId(user.id);
      if (!professor) {
        setEhProfessor(false);
        return;
      }
      setEhProfessor(true);

      const [tccs, arquivos, alunos, usuarios] = await Promise.all([
        tccService.listarPorOrientadorId(professor.id),
        arquivoService.listar({ _sort: 'enviadoEm', _order: 'desc' }),
        alunoService.listar(),
        usuarioService.listar(),
      ]);

      const lista: VersaoOrientando[] = [];
      arquivos.forEach((arquivo) => {
        const tcc = tccs.find((t) => t.id === arquivo.tccId);
        if (!tcc) return;
        const aluno = alunos.find((a) => a.id === tcc.alunoId);
        const usuario = usuarios.find((u) => u.id === aluno?.usuarioId);
        lista.push({
          ...arquivo,
          tcc,
          alunoNome: usuario?.nome ?? '—',
          alunoUsuarioId: usuario?.id ?? 0,
        });
      });
      setVersoes(lista);
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar as versões dos orientandos.' });
    } finally {
      setCarregando(false);
    }
  }, [user]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  const abrir = (versao: VersaoOrientando, acao: Decisao) => {
    setSelecionada(versao);
    setDecisao(acao);
    setParecer('');
    setErroParecer(undefined);
  };

  const fechar = () => setSelecionada(null);

  const confirmar = async () => {
    if (!selecionada) return;
    if (decisao === 'REJEITAR' && parecer.trim().length < 10) {
      setErroParecer('Explique ao aluno o motivo da rejeição (mínimo de 10 caracteres).');
      return;
    }

    setSalvando(true);
    try {
      const aprovado = decisao === 'APROVAR';
      await arquivoService.atualizarStatus(
        selecionada.id,
        aprovado ? 'APROVADO_ORIENTADOR' : 'REJEITADO',
        parecer.trim() || (aprovado ? 'Versão aprovada pelo orientador.' : '')
      );

      const liberaBanca =
        aprovado && selecionada.tipo === 'PRE_BANCA' && selecionada.tcc.status === 'EM_ANDAMENTO';
      if (liberaBanca) {
        await tccService.atualizarStatus(selecionada.tcc.id, 'APTO_BANCA');
      }

      if (selecionada.alunoUsuarioId) {
        await notificacaoService.criar({
          usuarioId: selecionada.alunoUsuarioId,
          bancaId: null,
          tipo: 'ENVIO_ARQUIVO',
          mensagem: aprovado
            ? `Seu orientador aprovou o PDF ${selecionada.tipo} (v${selecionada.versao}).`
            : `Seu orientador rejeitou o PDF ${selecionada.tipo} (v${selecionada.versao}). Veja a observação.`,
          lida: false,
          enviadaEm: new Date().toISOString(),
        });
      }

      setMensagem({
        tipo: 'success',
        texto: aprovado
          ? `Versão v${selecionada.versao} de ${selecionada.alunoNome} aprovada.${
              liberaBanca ? ' O TCC agora está APTO_BANCA.' : ''
            }`
          : `Versão v${selecionada.versao} de ${selecionada.alunoNome} rejeitada.`,
      });
      fechar();
      await carregar();
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Não foi possível registrar a decisão. Tente novamente.' });
    } finally {
      setSalvando(false);
    }
  };

  const colunas: Column<VersaoOrientando>[] = [
    {
      header: 'Aluno / TCC',
      render: (v) => (
        <div>
          <div className="fw-semibold">{v.alunoNome}</div>
          <div className="small text-secondary">{v.tcc.titulo}</div>
        </div>
      ),
    },
    { header: 'Versão', render: (v) => <span className="fw-semibold">v{v.versao}</span> },
    { header: 'Tipo', accessor: 'tipo' },
    { header: 'Enviado em', render: (v) => formatarDataHora(v.enviadoEm) },
    { header: 'Tamanho', render: (v) => formatarTamanho(v.tamanhoBytes) },
    { header: 'Status', render: (v) => <Badge variant={varianteStatusArquivo[v.status]}>{v.status}</Badge> },
  ];

  const visiveis = somentePendentes ? versoes.filter((v) => v.status === 'PENDENTE') : versoes;
  const pendentes = versoes.filter((v) => v.status === 'PENDENTE').length;

  if (!ehProfessor) {
    return <Alert variant="warning">Esta tela é exclusiva para professores orientadores.</Alert>;
  }

  return (
    <div>
      <PageHeader
        eyebrow="Área do professor"
        title="Orientandos e PDFs"
        subtitle={`Versões enviadas pelos seus orientandos · ${pendentes} aguardando análise.`}
        actions={
          <div className="btn-group" role="group" aria-label="Filtrar versões">
            <Button
              variant={somentePendentes ? 'primary' : 'outline-primary'}
              size="sm"
              aria-pressed={somentePendentes}
              onClick={() => setSomentePendentes(true)}
            >
              Pendentes
            </Button>
            <Button
              variant={somentePendentes ? 'outline-primary' : 'primary'}
              size="sm"
              aria-pressed={!somentePendentes}
              onClick={() => setSomentePendentes(false)}
            >
              Todas
            </Button>
          </div>
        }
      />

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      <Card>
        {carregando ? (
          <div className="d-flex justify-content-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Carregando...</span>
            </div>
          </div>
        ) : (
          <Table
            columns={colunas}
            data={visiveis}
            renderActions={(v) =>
              v.status === 'PENDENTE' ? (
                <div className="d-flex gap-2">
                  <Button variant="success" size="sm" onClick={() => abrir(v, 'APROVAR')}>
                    Aprovar
                  </Button>
                  <Button variant="outline-danger" size="sm" onClick={() => abrir(v, 'REJEITAR')}>
                    Rejeitar
                  </Button>
                </div>
              ) : (
                <span className="small text-secondary">{v.observacao || '—'}</span>
              )
            }
          />
        )}
      </Card>

      <Modal
        show={selecionada !== null}
        title={decisao === 'APROVAR' ? 'Aprovar versão' : 'Rejeitar versão'}
        onClose={fechar}
      >
        {selecionada && (
          <>
            <p className="mb-1 fw-semibold">{selecionada.tcc.titulo}</p>
            <p className="small text-secondary mb-3">
              {selecionada.alunoNome} · v{selecionada.versao} · {selecionada.tipo} ·{' '}
              {formatarTamanho(selecionada.tamanhoBytes)} · TCC{' '}
              <Badge variant={varianteStatusTcc[selecionada.tcc.status]}>{selecionada.tcc.status}</Badge>
            </p>
            {selecionada.observacao && (
              <div className="p-2 bg-light border rounded small mb-3">
                <strong>Observação do aluno:</strong> {selecionada.observacao}
              </div>
            )}
            {decisao === 'APROVAR' && selecionada.tipo === 'PRE_BANCA' && (
              <Alert variant="info">Ao aprovar esta versão PRE_BANCA, o TCC passa para APTO_BANCA.</Alert>
            )}
            <TextArea
              label={decisao === 'APROVAR' ? 'Parecer (opcional)' : 'Motivo da rejeição'}
              name="parecer"
              rows={4}
              value={parecer}
              onChange={(e) => {
                setParecer(e.target.value);
                setErroParecer(undefined);
              }}
              error={erroParecer}
            />
            <div className="d-flex justify-content-end gap-2">
              <Button variant="outline-secondary" onClick={fechar} disabled={salvando}>
                Cancelar
              </Button>
              <Button
                variant={decisao === 'APROVAR' ? 'success' : 'danger'}
                onClick={confirmar}
                disabled={salvando}
              >
                {salvando ? 'Salvando...' : decisao === 'APROVAR' ? 'Confirmar aprovação' : 'Confirmar rejeição'}
              </Button>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}
