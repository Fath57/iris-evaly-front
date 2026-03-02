export const generateExamResultPDF = (results: any, studentName: string) => {
  const content = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @page {
      size: A4;
      margin: 2cm;
    }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      line-height: 1.6;
      color: #333;
    }
    .header {
      text-align: center;
      margin-bottom: 40px;
      border-bottom: 3px solid #f9b104;
      padding-bottom: 20px;
    }
    .logo {
      font-size: 32px;
      font-weight: bold;
      color: #f9b104;
      margin-bottom: 10px;
    }
    .title {
      font-size: 24px;
      font-weight: bold;
      color: #000;
      margin-bottom: 10px;
    }
    .subtitle {
      font-size: 14px;
      color: #666;
    }
    .status {
      display: inline-block;
      padding: 10px 30px;
      border-radius: 25px;
      font-size: 18px;
      font-weight: bold;
      margin: 20px 0;
    }
    .passed {
      background-color: #d4edda;
      color: #155724;
    }
    .failed {
      background-color: #f8d7da;
      color: #721c24;
    }
    .stats {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 20px;
      margin: 30px 0;
    }
    .stat-card {
      border: 1px solid #ddd;
      border-radius: 8px;
      padding: 20px;
      background: #f8f9fa;
    }
    .stat-label {
      font-size: 12px;
      color: #666;
      margin-bottom: 5px;
    }
    .stat-value {
      font-size: 28px;
      font-weight: bold;
      color: #f9b104;
    }
    .section-title {
      font-size: 20px;
      font-weight: bold;
      margin: 40px 0 20px 0;
      color: #000;
      border-bottom: 2px solid #f9b104;
      padding-bottom: 10px;
    }
    .question-block {
      margin-bottom: 30px;
      padding: 20px;
      border: 1px solid #ddd;
      border-radius: 8px;
      page-break-inside: avoid;
    }
    .question-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 15px;
    }
    .question-number {
      font-weight: bold;
      color: #f9b104;
    }
    .question-text {
      font-size: 16px;
      font-weight: 600;
      margin: 10px 0;
      color: #000;
    }
    .answer-section {
      margin-top: 15px;
      padding: 15px;
      background: #f8f9fa;
      border-radius: 6px;
    }
    .correct {
      background: #d4edda;
    }
    .incorrect {
      background: #f8d7da;
    }
    .answer-label {
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
      margin-bottom: 5px;
    }
    .answer-text {
      font-size: 14px;
      margin: 5px 0;
    }
    .points {
      display: inline-block;
      padding: 5px 15px;
      border-radius: 15px;
      font-size: 14px;
      font-weight: bold;
    }
    .points-earned {
      background: #d4edda;
      color: #155724;
    }
    .points-lost {
      background: #f8d7da;
      color: #721c24;
    }
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 2px solid #f9b104;
      text-align: center;
      font-size: 12px;
      color: #666;
    }
    .values {
      margin-top: 30px;
      padding: 20px;
      background: #fff8e1;
      border-left: 4px solid #f9b104;
      border-radius: 4px;
    }
    .values-title {
      font-weight: bold;
      margin-bottom: 10px;
      color: #f9b104;
    }
    .values-list {
      display: flex;
      gap: 20px;
      font-size: 12px;
    }
  </style>
</head>
<body>
  <div class="header">
    <div class="logo">IRIS</div>
    <div class="title">Récapitulatif d'examen</div>
    <div class="subtitle">Étudiant: ${studentName}</div>
    <div class="subtitle">Date: ${new Date().toLocaleDateString('fr-FR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })}</div>
  </div>

  <div style="text-align: center;">
    <h2 style="margin: 0 0 10px 0; color: #000;">${results.exam.title}</h2>
    <div class="status ${(results.score / results.max_score * 100) >= results.exam.pass_percentage ? 'passed' : 'failed'}">
      ${(results.score / results.max_score * 100) >= results.exam.pass_percentage ? 'Réussi ✓' : 'Échoué ✗'}
    </div>
  </div>

  <div class="stats">
    <div class="stat-card">
      <div class="stat-label">Score obtenu</div>
      <div class="stat-value">${results.score} / ${results.max_score}</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Pourcentage</div>
      <div class="stat-value">${Math.round((results.score / results.max_score) * 100)}%</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Temps passé</div>
      <div class="stat-value">${Math.floor(results.time_spent_seconds / 60)} min</div>
    </div>
    <div class="stat-card">
      <div class="stat-label">Seuil de réussite</div>
      <div class="stat-value">${results.exam.pass_percentage}%</div>
    </div>
  </div>

  ${results.exam.show_feedback ? `
  <div class="section-title">Détail des réponses</div>

  ${results.answers.map((answer: any, index: number) => {
    const isCorrect = answer.is_correct;
    return `
    <div class="question-block">
      <div class="question-header">
        <span class="question-number">Question ${index + 1}</span>
        <span class="points ${isCorrect ? 'points-earned' : 'points-lost'}">
          ${answer.points_earned} / ${answer.question.points} points
        </span>
      </div>

      <div class="question-text">${answer.question.question_text}</div>

      <div class="answer-section ${isCorrect ? 'correct' : 'incorrect'}">
        <div class="answer-label">Votre réponse:</div>
        <div class="answer-text">
          ${answer.question.question_type === 'short_text'
            ? (answer.text_answer || 'Non répondu')
            : answer.question.question_type === 'true_false'
            ? (answer.selected_option_ids[0] === 'true' ? 'Vrai' : 'Faux')
            : answer.question.options
                .filter((opt: any) => answer.selected_option_ids.includes(opt.id))
                .map((opt: any) => opt.option_text)
                .join(', ') || 'Non répondu'
          }
        </div>

        ${!isCorrect && answer.question.question_type !== 'short_text' ? `
          <div class="answer-label" style="margin-top: 15px;">Réponse correcte:</div>
          <div class="answer-text">
            ${answer.question.question_type === 'true_false'
              ? (answer.question.options.find((o: any) => o.is_correct)?.option_text || '')
              : answer.question.options
                  .filter((opt: any) => opt.is_correct)
                  .map((opt: any) => opt.option_text)
                  .join(', ')
            }
          </div>
        ` : ''}

        ${answer.question.explanation ? `
          <div class="answer-label" style="margin-top: 15px;">Explication:</div>
          <div class="answer-text">${answer.question.explanation}</div>
        ` : ''}
      </div>
    </div>
    `;
  }).join('')}
  ` : '<p style="text-align: center; color: #666; font-style: italic;">Les réponses détaillées ne sont pas disponibles pour cet examen.</p>'}

  <div class="values">
    <div class="values-title">Valeurs IRIS</div>
    <div class="values-list">
      <span>• Innovation</span>
      <span>• Rigueur</span>
      <span>• Technologie</span>
      <span>• Réussite</span>
    </div>
  </div>

  <div class="footer">
    <p>Document généré par la plateforme d'examen IRIS</p>
    <p>Ce document est confidentiel et destiné uniquement à l'étudiant concerné.</p>
  </div>
</body>
</html>
  `;

  const blob = new Blob([content], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `IRIS_Resultat_${results.exam.title.replace(/[^a-z0-9]/gi, '_')}_${new Date().toISOString().split('T')[0]}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
