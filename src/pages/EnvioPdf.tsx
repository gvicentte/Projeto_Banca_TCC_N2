import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import Alert from '../components/Alert';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import Select from '../components/Select';
import Table, { type Column } from '../components/Table';
import TextArea from '../components/TextArea';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc, TipoArquivoTcc } from '../models/ArquivoTcc';
import type { Tcc } from '../models/Tcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { tccService } from '../services/tccService';
import { formatarDataHora, formatarTamanho, varianteStatusArquivo } from '../utils/formatadores';

const TAMANHO_MAXIMO = 20 * 1024 * 1024;

const opcoesTipo: { value: TipoArquivoTcc; label: string }[] = [
  { value: 'PRE_BANCA', label: 'PRE_BANCA — versão para a banca' },
  { value: 'VERSAO_CORRIGIDA', label: 'VERSAO_CORRIGIDA — correções solicitadas' },
  { value: 'VERSAO_FINAL', label: 'VERSAO_FINAL — pós-defesa aprovado' },
];

function validarArquivo(arquivo: File): string | null {
  const ehPdf = arquivo.type === 'application/pdf' || arquivo.name.toLowerCase().endsWith('.pdf');
  if (!ehPdf) return 'Formato inválido. Envie apenas arquivos PDF (.pdf).';
  if (arquivo.size > TAMANHO_MAXIMO) {
    return `O arquivo tem ${formatarTamanho(arquivo.size)} e excede o limite de 20 MB.`;
  }
  return null;
}

async function calcularHash(arquivo: File): Promise<string> {
  const buffer = await arquivo.arrayBuffer();
  const digest = await crypto.subtle.digest('SHA-256', buffer);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export default function EnvioPdf() {
  const { user } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);

  const [tcc, setTcc] = useState<Tcc | null>(null);
  const [arquivos, setArquivos] = useState<ArquivoTcc[]>([]);
  const [tipo, setTipo] = useState<TipoArquivoTcc>('PRE_BANCA');
  const [observacao, setObservacao] = useState('');
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [erroArquivo, setErroArquivo] = useState<string | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [enviando, setEnviando] = useState(false);
  const [arrastando, setArrastando] = useState(false);
  const [mensagem, setMensagem] = useState<{ tipo: 'success' | 'danger'; texto: string } | null>(null);

  const carregarArquivos = async (tccId: number) => {
    setArquivos(await arquivoService.listarPorTccId(tccId));
  };

  useEffect(() => {
    if (!user) return;

    const carregar = async () => {
      setCarregando(true);
      try {
        const aluno = await alunoService.buscarPorUsuarioId(user.id);
        if (!aluno) return;
        const tccs = await tccService.buscarPorAlunoId(aluno.id);
        if (tccs.length === 0) return;
        setTcc(tccs[0]);
        await carregarArquivos(tccs[0].id);
      } catch {
        setMensagem({ tipo: 'danger', texto: 'Não foi possível carregar o histórico de versões.' });
      } finally {
        setCarregando(false);
      }
    };

    carregar();
  }, [user]);

  const selecionar = (selecionado: File | undefined) => {
    setMensagem(null);
    if (!selecionado) return;
    const erro = validarArquivo(selecionado);
    setErroArquivo(erro);
    setArquivo(erro ? null : selecionado);
  };

  const aoEscolher = (e: ChangeEvent<HTMLInputElement>) => {
    selecionar(e.target.files?.[0]);
    e.target.value = '';
  };

  const aoSoltar = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setArrastando(false);
    selecionar(e.dataTransfer.files[0]);
  };

  const enviar = async (e: FormEvent) => {
    e.preventDefault();
    setMensagem(null);
    if (!tcc || !user) return;
    if (!arquivo) {
      setErroArquivo('Selecione o arquivo PDF que será enviado.');
      return;
    }
    if (arquivos.some((a) => a.status === 'PENDENTE')) {
      setMensagem({
        tipo: 'danger',
        texto: 'Já existe uma versão aguardando a análise do orientador. Aguarde a resposta antes de enviar outra.',
      });
      return;
    }

    setEnviando(true);
    try {
      const versao = arquivos.reduce((maior, a) => Math.max(maior, a.versao), 0) + 1;
      await arquivoService.criar({
        tccId: tcc.id,
        enviadoPor: user.id,
        tipo,
        versao,
        nomeOriginal: arquivo.name,
        caminhoStorage: `/uploads/tcc_${tcc.id}_v${versao}.pdf`,
        mimeType: 'application/pdf',
        tamanhoBytes: arquivo.size,
        hashSha256: await calcularHash(arquivo),
        enviadoEm: new Date().toISOString(),
        status: 'PENDENTE',
        observacao: observacao.trim(),
      });
      await carregarArquivos(tcc.id);
      setMensagem({ tipo: 'success', texto: `Versão v${versao} enviada para análise do orientador.` });
      setArquivo(null);
      setObservacao('');
    } catch {
      setMensagem({ tipo: 'danger', texto: 'Falha ao registrar o envio. Tente novamente.' });
    } finally {
      setEnviando(false);
    }
  };

  const colunas: Column<ArquivoTcc>[] = [
    { header: 'Versão', render: (a) => <span className="fw-semibold">v{a.versao}</span> },
    { header: 'Tipo', accessor: 'tipo' },
    { header: 'Enviado em', render: (a) => formatarDataHora(a.enviadoEm) },
    { header: 'Tamanho', render: (a) => formatarTamanho(a.tamanhoBytes) },
    { header: 'Status', render: (a) => <Badge variant={varianteStatusArquivo[a.status]}>{a.status}</Badge> },
    {
      header: 'Observação',
      render: (a) => <span className="small text-secondary">{a.observacao || '—'}</span>,
    },
  ];

  if (carregando) {
    return (
      <div className="d-flex justify-content-center py-5">
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Carregando...</span>
        </div>
      </div>
    );
  }

  if (!tcc) {
    return (
      <div>
        <h1 className="h3 fw-bold text-dark mb-4">Envio do arquivo do TCC</h1>
        <Alert variant="warning">
          Você ainda não cadastrou seu TCC. <Link to="/meu-tcc">Cadastre o TCC</Link> antes de enviar o PDF.
        </Alert>
      </div>
    );
  }

  const aprovada = arquivos.find((a) => a.status === 'APROVADO_ORIENTADOR');

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold text-dark mb-1">Envio do arquivo do TCC</h1>
        <p className="text-secondary mb-0">{tcc.titulo}</p>
      </div>

      {mensagem && (
        <Alert variant={mensagem.tipo} onClose={() => setMensagem(null)}>
          {mensagem.texto}
        </Alert>
      )}

      <div className="row g-4">
        <div className="col-12 col-xl-5">
          <Card className="border-0">
            <form onSubmit={enviar} noValidate>
              <Select
                label="Tipo de envio"
                name="tipo"
                value={tipo}
                onChange={(e) => setTipo(e.target.value as TipoArquivoTcc)}
                options={opcoesTipo}
              />

              <input
                type="file"
                ref={inputRef}
                accept="application/pdf"
                className="d-none"
                onChange={aoEscolher}
              />

              <div
                className={`upload-dropzone mb-1 ${erroArquivo ? 'border-danger' : ''} ${arrastando ? 'bg-light' : ''}`}
                role="button"
                tabIndex={0}
                onClick={() => inputRef.current?.click()}
                onKeyDown={(e) => e.key === 'Enter' && inputRef.current?.click()}
                onDragOver={(e) => {
                  e.preventDefault();
                  setArrastando(true);
                }}
                onDragLeave={() => setArrastando(false)}
                onDrop={aoSoltar}
              >
                <div className="text-primary mb-2" style={{ fontSize: '2.5rem' }}>
                  ☁️
                </div>
                <div className="fw-semibold text-dark mb-1">Arraste o PDF aqui</div>
                <div className="text-secondary small">ou clique para selecionar · somente .pdf · máx. 20 MB</div>
              </div>
              {erroArquivo && <div className="text-danger small mb-3">{erroArquivo}</div>}

              {arquivo && (
                <div className="border rounded p-3 my-3 bg-white d-flex align-items-center gap-3">
                  <div style={{ fontSize: '1.8rem' }}>📕</div>
                  <div className="flex-grow-1 small">
                    <div className="fw-medium text-dark text-break">{arquivo.name}</div>
                    <div className="text-secondary">{formatarTamanho(arquivo.size)}</div>
                  </div>
                  <button
                    type="button"
                    className="btn-close"
                    aria-label="Remover arquivo"
                    onClick={() => setArquivo(null)}
                  />
                </div>
              )}

              <div className="mt-3">
                <TextArea
                  label="Observação para o orientador"
                  name="observacao"
                  rows={3}
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Ex.: ajustei a seção de resultados conforme a reunião."
                />
              </div>

              <Button type="submit" variant="primary" className="w-100 py-2 fw-semibold" disabled={enviando}>
                {enviando ? 'Enviando...' : 'Enviar arquivo'}
              </Button>
            </form>
          </Card>
        </div>

        <div className="col-12 col-xl-7">
          <Card title="Histórico de versões" className="border-0">
            <Table columns={colunas} data={arquivos} />
            {aprovada?.hashSha256 && (
              <div className="mt-3 p-3 bg-light border rounded-3 d-flex align-items-start gap-2 small text-secondary">
                <span>🛡️</span>
                <span className="text-break">
                  Hash SHA-256 da v{aprovada.versao}: <strong>{aprovada.hashSha256}</strong>. Este é o arquivo que
                  será avaliado pela banca.
                </span>
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
