import React, { useEffect, useMemo, useState } from "react";
import Charts from "./components/Charts";

const BASE_URL = "https://opentdb.com/api.php";
const TARGET_COUNT = 51;

function decodeHtml(html) {
  const txt = document.createElement("textarea");
  txt.innerHTML = html;
  return txt.value;
}

async function fetchBatch(amount = 50) {
  const url = `${BASE_URL}?amount=${amount}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data.results)) throw new Error("Bad API response");
  return data.results.map((q) => ({
    ...q,
    question: decodeHtml(q.question),
    correct_answer: decodeHtml(q.correct_answer),
    incorrect_answers: q.incorrect_answers.map((a) => decodeHtml(a)),
  }));
}

export default function App() {
  const [questions, setQuestions] = useState([]);
  const [filtered, setFiltered] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadQuestions() {
      setLoading(true);
      setError("");

      const cached = localStorage.getItem("triviaData_v2");
      if (cached) {
        try {
          const parsed = JSON.parse(cached);
          if (Array.isArray(parsed) && parsed.length >= TARGET_COUNT) {
            setQuestions(parsed);
            setLoading(false);
            return;
          }
        } catch {
          localStorage.removeItem("triviaData_v2");
        }
      }

      try {
        const uniqueMap = new Map();
        let attempts = 0;
        const maxAttempts = 8;

        while (uniqueMap.size < TARGET_COUNT && attempts < maxAttempts) {
          const remaining = TARGET_COUNT - uniqueMap.size;
          const amount = remaining > 50 ? 50 : Math.max(10, remaining);

          try {
            const batch = await fetchBatch(amount);
            batch.forEach((q) => {
              const key = q.question.trim();
              if (!uniqueMap.has(key)) uniqueMap.set(key, q);
            });
          } catch (err) {
            console.warn("Batch fetch failed, retrying...", err);
            await new Promise((r) => setTimeout(r, 800 * (attempts + 1)));
          }

          attempts++;
        }

        const final = Array.from(uniqueMap.values()).slice(
          0,
          Math.max(TARGET_COUNT, uniqueMap.size)
        );

        setQuestions(final);
        localStorage.setItem("triviaData_v2", JSON.stringify(final));
      } catch (err) {
        console.error(err);
        setError("Failed to fetch trivia data");
      } finally {
        setLoading(false);
      }
    }

    loadQuestions();
  }, []);

  const categories = useMemo(() => {
    const set = new Set(questions.map((q) => q.category));
    return ["All", ...Array.from(set)];
  }, [questions]);

  const filteredQuestions = useMemo(() => {
    return selectedCategory === "All"
      ? questions
      : questions.filter((q) => q.category === selectedCategory);
  }, [questions, selectedCategory]);

  useEffect(() => {
    setFiltered(filteredQuestions);
  }, [filteredQuestions]);

  function handleRefresh() {
    localStorage.removeItem("triviaData_v2");
    setQuestions([]);
    setSelectedCategory("All");
    setLoading(true);
    window.location.reload();
  }

  if (loading) return <p className="center">Loading questions...</p>;
  if (error) return <p className="center error">{error}</p>;
  if (!questions.length) return <p className="center">No questions available.</p>;

  return (
    <div className="app-root">
      <header className="header">
        <h1>Trivia Visualizer</h1>
        <div className="controls">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="select"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button className="btn" onClick={handleRefresh}>
            🔄 Refresh
          </button>
        </div>
      </header>

      <main>
        <div className="meta">
          <p>
            Total fetched: <strong>{questions.length}</strong>
          </p>
          <p>
            Showing (filtered): <strong>{filtered.length}</strong>
          </p>
        </div>

        <Charts questions={questions} selectedCategory={selectedCategory} />
      </main>

      <footer className="footer">Made with ❤️ — Open Trivia DB</footer>
    </div>
  );
}
