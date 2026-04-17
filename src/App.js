import { useState } from 'react';
import axios from 'axios';
import './App.css';

function App() {
  const [text, setText] = useState('');
  const [summaryLength, setSummaryLength] = useState(3);
  const [summary, setSummary] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSummarize = async () => {
    if (!text.trim()) {
      setSummary('Please add some text to summarize.');
      return;
    }

    const apiUrl = 'https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-lite:generateContent';
    setLoading(true);
    setSummary('Summarizing...');

    try {
      const response = await axios({
        url: apiUrl,
        method: 'post',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.REACT_APP_OPENAI_KEY,
        },
        data: {
          contents: [
            {
              parts: [
                {
                  text: `Summarize the following ${text} into ${summaryLength} bullet points.\n\nRules:\n- One key idea per bullet\n- No repetition\n- No introduction or conclusion`,
                },
              ],
            },
          ],
        },
      });

      const parts = response?.data?.candidates?.[0]?.content?.parts;
      const candidateText = Array.isArray(parts)
        ? parts.map((part) => part.text || '').join('')
        : null;
      const result = candidateText || response?.data?.summary || response?.data?.result;
      setSummary(result || 'No summary returned from the API.');
    } catch (error) {
      console.error('Summarize request failed:', error);
      setSummary('Error: Unable to fetch a summary. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="App">
      <div className="summarizer-card">
        <h1>AI Summarizer</h1>
        <p>Paste your text below, choose a summary size, and click summarize.</p>

        <label htmlFor="sourceText">Text to summarize</label>
        <textarea
          id="sourceText"
          className="source-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Enter or paste your article, notes, or text here..."
          rows={10}
        />

        <div className="controls-row">
          <div className="control-group">
            <label htmlFor="summaryLength">Summary length</label>
            <input
              id="summaryLength"
              type="number"
              min="1"
              value={summaryLength}
              onChange={(e) => setSummaryLength(Number(e.target.value) || 1)}
            />
          </div>

          <button className="summarize-button" onClick={handleSummarize} disabled={loading}>
            {loading ? 'Summarizing...' : 'Summarize'}
          </button>
        </div>

        <div className="output-section">
          <label htmlFor="summaryOutput">Summary</label>
          <textarea
            id="summaryOutput"
            className="summary-output"
            value={summary}
            readOnly
            placeholder="Your summary will appear here..."
            rows={8}
          />
        </div>
      </div>
    </div>
  );
}

export default App;
