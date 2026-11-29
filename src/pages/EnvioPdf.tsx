import { useState, useEffect, ChangeEvent, FormEvent, useRef } from 'react';
import Badge from '../components/Badge';
import Button from '../components/Button';
import Card from '../components/Card';
import TextArea from '../components/TextArea';
import Alert from '../components/Alert';
import { useAuth } from '../context/AuthContext';
import type { ArquivoTcc, StatusArquivoTcc } from '../models/ArquivoTcc';
import { alunoService } from '../services/alunoService';
import { arquivoService } from '../services/arquivoService';
import { tccService } from '../services/tccService';

interface VersaoArquivo {
  id: number;
  versao: number;
  tipo: string;
  enviadoEm: string;
  tamanho: string;
  status: StatusArquivoTcc;
  hashSha256?: string;
  nomeOriginal: string;
}

export default function EnvioPdf() {
  const { user } = useAuth();
  const [tipoEnvio, setTipoEnvio] = useState('PRE_BANCA');
  const [observacao, setObservacao] = useState('Ajustei a seção de resultados conforme a reunião.');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploadProgress, setUploadProgress] = useState(72);
  const [alertMsg, setAlertMsg] = useState<{ type: 'success' | 'danger'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const [historico, setHistorico] = useState<VersaoArquivo[]>([
    {
      id: 2,
      versao: 2,
      tipo: 'PRE_BANCA',
      enviadoEm: '18/11/2026 10:32',
      tamanho: '4,8 MB',
      status: 'APROVADO_ORIENTADOR',
      hashSha256: '9f2c...a71e',
      nomeOriginal: 'tcc_mariana_v2.pdf',
    },
    {
      id: 1,
      versao: 1,
      tipo: 'PRE_BANCA',
      enviadoEm: '10/11/2026 21:05',
      tamanho: '4,1 MB',
      status: 'REJEITADO',
      hashSha256: '4a7b...1c14',
      nomeOriginal: 'tcc_mariana_v1.pdf',
    },
  ]);

  useEffect(() => {
    if (!user) return;

    const carregar = async () => {
      try {
        const aluno = await alunoService.buscarPorUsuarioId(user.id);
        if (!aluno) return;
        const tccs = await tccService.buscarPorAlunoId(aluno.id);
        if (tccs.length === 0) return;
        const arquivos: ArquivoTcc[] = await arquivoService.listarPorTccId(tccs[0].id);
        setHistorico(
          arquivos.map((item) => ({
            id: item.id,
            versao: item.versao,
            tipo: item.tipo,
            enviadoEm: new Date(item.enviadoEm).toLocaleString('pt-BR', {
              dateStyle: 'short',
              timeStyle: 'short',
            }),
            tamanho: `${(item.tamanhoBytes / (1024 * 1024)).toFixed(1)} MB`,
            status: item.status,
            hashSha256: item.hashSha256,
            nomeOriginal: item.nomeOriginal,
          }))
        );
      } catch {
        setAlertMsg({ type: 'danger', text: 'Não foi possível carregar o histórico de versões.' });
      }
    };

    carregar();
  }, [user]);

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    setAlertMsg(null);
    const file = e.target.files?.[0];
    if (!file) return;

    // RF07: Validar apenas PDF e até 20MB
    if (file.type !== 'application/pdf' && !file.name.toLowerCase().endsWith('.pdf')) {
      setAlertMsg({ type: 'danger', text: 'Formato inválido! Envie apenas arquivos PDF (.pdf).' });
      setSelectedFile(null);
      return;
    }

    const maxSize = 20 * 1024 * 1024; // 20MB
    if (file.size > maxSize) {
      setAlertMsg({ type: 'danger', text: 'O arquivo excede o limite máximo permitido de 20 MB.' });
      setSelectedFile(null);
      return;
    }

    setSelectedFile(file);
    setUploadProgress(100);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAlertMsg(null);

    const fileName = selectedFile ? selectedFile.name : 'tcc_mariana_v3.pdf';
    setIsSubmitting(true);

    const novaVersao: VersaoArquivo = {
      id: Date.now(),
      versao: historico.length + 1,
      tipo: tipoEnvio,
      enviadoEm: new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }),
      tamanho: selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : '5,1 MB',
      status: 'PENDENTE',
      hashSha256: '7b8c...e29f',
      nomeOriginal: fileName,
    };

    setTimeout(() => {
      setHistorico([novaVersao, ...historico]);
      setAlertMsg({ type: 'success', text: `Arquivo ${fileName} enviado com sucesso para avaliação do orientador!` });
      setSelectedFile(null);
      setIsSubmitting(false);
    }, 600);
  };

  return (
    <div>
      <div className="mb-4">
        <h1 className="h3 fw-bold text-dark mb-1">Envio do arquivo do TCC</h1>
      </div>

      {alertMsg && (
        <Alert variant={alertMsg.type} onClose={() => setAlertMsg(null)}>
          {alertMsg.text}
        </Alert>
      )}

      <div className="row g-4">
        {/* Coluna 1: Formulário de Envio */}
        <div className="col-12 col-lg-6">
          <div className="card shadow-sm border-0 rounded-3 p-4">
            <form onSubmit={handleSubmit}>
              {/* Tipo de Envio */}
              <div className="mb-3">
                <label className="form-label fw-semibold text-secondary small">Tipo de envio</label>
                <select
                  className="form-select"
                  value={tipoEnvio}
                  onChange={(e) => setTipoEnvio(e.target.value)}
                >
                  <option value="PRE_BANCA">PRE_BANCA — versão para a banca</option>
                  <option value="VERSAO_CORRIGIDA">VERSAO_CORRIGIDA — correções solicitadas</option>
                  <option value="VERSAO_FINAL">VERSAO_FINAL — pós-defesa aprovado</option>
                </select>
              </div>

              {/* Dropzone com estilo Figma */}
              <input
                type="file"
                ref={fileInputRef}
                accept="application/pdf"
                className="d-none"
                onChange={handleFileChange}
              />

              <div
                className="upload-dropzone mb-3"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="text-primary mb-2" style={{ fontSize: '2.5rem' }}>
                  ☁️
                </div>
                <div className="fw-semibold text-dark mb-1">Arraste o PDF aqui</div>
                <div className="text-secondary small">
                  ou clique para selecionar · somente .pdf · máx. 20 MB
                </div>
              </div>

              {/* Indicador de arquivo selecionado / progresso */}
              <div className="border rounded p-3 mb-3 bg-white d-flex align-items-center gap-3">
                <div style={{ fontSize: '1.8rem' }}>📕</div>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between small fw-medium mb-1">
                    <span className="text-dark">{selectedFile ? selectedFile.name : 'tcc_mariana_v3.pdf'}</span>
                    <span className="text-secondary">{uploadProgress}%</span>
                  </div>
                  <div className="progress" style={{ height: '6px' }}>
                    <div
                      className="progress-bar bg-primary"
                      role="progressbar"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Observação para o Orientador */}
              <div className="mb-4">
                <TextArea
                  label="Observação para o orientador"
                  rows={3}
                  value={observacao}
                  onChange={(e) => setObservacao(e.target.value)}
                  placeholder="Escreva alguma observação para o orientador..."
                />
              </div>

              <Button
                type="submit"
                variant="primary"
                className="w-100 py-2 fw-semibold"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Enviando...' : 'Enviar arquivo'}
              </Button>
            </form>
          </div>
        </div>

        {/* Coluna 2: Histórico de Versões */}
        <div className="col-12 col-lg-6">
          <Card title="Histórico de versões" className="border-0">
            <div className="table-responsive">
              <table className="table table-hover align-middle mb-0">
                <thead className="table-light">
                  <tr className="small text-secondary">
                    <th>Versão</th>
                    <th>Tipo</th>
                    <th>Enviado em</th>
                    <th>Tamanho</th>
                    <th>Status</th>
                    <th className="text-end">Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {historico.map((v) => (
                    <tr key={v.id} className="small">
                      <td className="fw-semibold">v{v.versao}</td>
                      <td>{v.tipo}</td>
                      <td>{v.enviadoEm}</td>
                      <td>{v.tamanho}</td>
                      <td>
                        <Badge
                          variant={v.status === 'APROVADO_ORIENTADOR' ? 'aprovado' : 'rejeitado'}
                        >
                          {v.status}
                        </Badge>
                      </td>
                      <td className="text-end">
                        <button
                          type="button"
                          className="btn btn-outline-secondary btn-sm p-1 px-2"
                          title="Baixar versão"
                          onClick={() => alert(`Iniciando download do arquivo ${v.nomeOriginal}`)}
                        >
                          📥
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Box informativo de Hash SHA-256 */}
            <div className="mt-4 p-3 bg-light border rounded-3 d-flex align-items-center gap-2 small text-secondary">
              <span className="text-dark">🛡️</span>
              <span>
                Hash SHA-256 da v2: <strong>9f2c...a71e</strong> — este é o arquivo que será avaliado pela banca.
              </span>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
