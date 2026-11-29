import { useState, useMemo, FormEvent } from 'react';
import Button from '../components/Button';
import TextArea from '../components/TextArea';
import Alert from '../components/Alert';

export default function AvaliacaoBanca() {
  // Critérios conforme protótipo do Figma
  const [criterio1, setCriterio1] = useState('2.7'); // Texto e fundamentação (0-3)
  const [criterio2, setCriterio2] = useState('3.6'); // Metodologia e resultados (0-4)
  const [criterio3, setCriterio3] = useState('1.8'); // Apresentação oral (0-2)
  const [criterio4, setCriterio4] = useState('0.9'); // Arguição (0-1)

  const [parecer, setParecer] = useState(
    'Trabalho bem estruturado, com metodologia reprodutível. Sugiro ampliar a discussão sobre a validação cruzada e corrigir a numeração das figuras do capítulo 4.'
  );
  const [exigirCorrecoes, setExigirCorrecoes] = useState(true);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Soma automática das notas (RF14)
  const notaFinal = useMemo(() => {
    const n1 = parseFloat(criterio1) || 0;
    const n2 = parseFloat(criterio2) || 0;
    const n3 = parseFloat(criterio3) || 0;
    const n4 = parseFloat(criterio4) || 0;
    const soma = n1 + n2 + n3 + n4;
    return Math.min(10, Math.max(0, parseFloat(soma.toFixed(1))));
  }, [criterio1, criterio2, criterio3, criterio4]);

  const resultado = useMemo(() => {
    if (notaFinal < 6.0) return 'REPROVADO';
    if (exigirCorrecoes) return 'APROVADO_COM_RESSALVAS';
    return 'APROVADO';
  }, [notaFinal, exigirCorrecoes]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    setFeedback({
      type: 'success',
      text: `Avaliação registrada com sucesso! Nota: ${notaFinal.toFixed(1)} — Resultado: ${resultado}`,
    });
  };

  const handleSalvarRascunho = () => {
    setFeedback({
      type: 'info',
      text: 'Rascunho da avaliação salvo localmente.',
    });
  };

  return (
    <div>
      {/* Cabeçalho com papel e detalhes */}
      <div className="mb-4">
        <h1 className="h3 fw-bold text-dark mb-1">Avaliação da banca</h1>
        <div className="d-flex align-items-center gap-2 text-secondary small">
          <span>25/11/2026 · 10:00 · Bloco C – Sala 204 · Papel:</span>
          <span className="badge bg-secondary">AVALIADOR</span>
        </div>
      </div>

      {feedback && (
        <Alert variant={feedback.type} onClose={() => setFeedback(null)}>
          {feedback.text}
        </Alert>
      )}

      <div className="row g-4">
        {/* Coluna 1: Dados do TCC e Composição da Banca */}
        <div className="col-12 col-lg-5">
          <div className="card shadow-sm border-0 rounded-3 p-4">
            <div className="mb-3">
              <span className="text-secondary small fw-medium">Aluno</span>
              <h2 className="h5 fw-bold text-dark mb-0">Mariana Oliveira</h2>
            </div>

            <div className="mb-4">
              <span className="text-secondary small fw-medium">Título</span>
              <h3 className="h6 fw-semibold text-dark mb-0">
                Classificação de imagens de raio-X com redes neurais convolucionais
              </h3>
            </div>

            {/* Card do PDF do Trabalho (Figma) */}
            <div className="border rounded-3 p-3 d-flex align-items-center justify-content-between mb-4 bg-light">
              <div className="d-flex align-items-center gap-3">
                <span style={{ fontSize: '2rem' }}>📕</span>
                <div>
                  <div className="fw-semibold text-dark small">tcc_mariana_v2.pdf</div>
                  <div className="text-secondary" style={{ fontSize: '0.75rem' }}>
                    PRE_BANCA · 4,8 MB
                  </div>
                </div>
              </div>
              <button
                type="button"
                className="btn btn-outline-primary btn-sm px-3"
                onClick={() => alert('Visualizando PDF do TCC (tcc_mariana_v2.pdf)...')}
              >
                Abrir
              </button>
            </div>

            {/* Composição da Banca */}
            <div>
              <span className="text-secondary small fw-medium d-block mb-2">Composição</span>
              <ul className="list-unstyled d-flex flex-column gap-2 small text-dark mb-0">
                <li className="d-flex align-items-center gap-2">
                  <span>•</span>
                  <span><strong>Prof. Dr. Carlos Lima</strong> — presidente</span>
                </li>
                <li className="d-flex align-items-center gap-2">
                  <span>•</span>
                  <span><strong>Profa. Dra. Marta Alves</strong> — avaliadora</span>
                </li>
                <li className="d-flex align-items-center gap-2">
                  <span>•</span>
                  <span><strong>Prof. Dr. Rui Prado</strong> — avaliador externo</span>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Coluna 2: Critérios de Avaliação e Nota */}
        <div className="col-12 col-lg-7">
          <div className="card shadow-sm border-0 rounded-3 p-4">
            <h2 className="h6 fw-bold text-dark mb-3">Critérios</h2>

            <form onSubmit={handleSubmit}>
              <div className="row g-3 mb-4">
                {/* Critério 1 */}
                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary small fw-semibold">
                    Texto e fundamentação (0–3)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="3"
                    className="form-control"
                    value={criterio1}
                    onChange={(e) => setCriterio1(e.target.value)}
                  />
                </div>

                {/* Critério 2 */}
                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary small fw-semibold">
                    Metodologia e resultados (0–4)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="4"
                    className="form-control"
                    value={criterio2}
                    onChange={(e) => setCriterio2(e.target.value)}
                  />
                </div>

                {/* Critério 3 */}
                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary small fw-semibold">
                    Apresentação oral (0–2)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="2"
                    className="form-control"
                    value={criterio3}
                    onChange={(e) => setCriterio3(e.target.value)}
                  />
                </div>

                {/* Critério 4 */}
                <div className="col-12 col-sm-6">
                  <label className="form-label text-secondary small fw-semibold">
                    Arguição (0–1)
                  </label>
                  <input
                    type="number"
                    step="0.1"
                    min="0"
                    max="1"
                    className="form-control"
                    value={criterio4}
                    onChange={(e) => setCriterio4(e.target.value)}
                  />
                </div>
              </div>

              {/* Box de Destaque da Nota Atribuída (Figma) */}
              <div className="p-3 rounded-3 bg-light border d-flex justify-content-between align-items-center mb-4">
                <span className="fw-bold text-dark">Nota atribuída</span>
                <span className="h2 fw-bold text-primary mb-0">{notaFinal.toFixed(1)}</span>
              </div>

              {/* Parecer do Avaliador */}
              <div className="mb-3">
                <TextArea
                  label="Parecer"
                  rows={4}
                  value={parecer}
                  onChange={(e) => setParecer(e.target.value)}
                  placeholder="Registre as considerações detalhadas da avaliação..."
                />
              </div>

              {/* Checkbox de Exigência de Correções */}
              <div className="form-check mb-4">
                <input
                  className="form-check-input"
                  type="checkbox"
                  id="exigirCorrecoes"
                  checked={exigirCorrecoes}
                  onChange={(e) => setExigirCorrecoes(e.target.checked)}
                />
                <label className="form-check-label small text-dark fw-medium" htmlFor="exigirCorrecoes">
                  Exigir correções antes da versão final
                </label>
              </div>

              {/* Botões do Rodapé */}
              <div className="d-flex justify-content-end gap-2">
                <Button variant="outline-secondary" onClick={handleSalvarRascunho}>
                  Salvar rascunho
                </Button>
                <Button type="submit" variant="primary">
                  Registrar avaliação
                </Button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
