import React, { useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
  ResponsiveContainer,
} from "recharts";

const COLORS = ["#6b5b95", "#feb236", "#d64161", "#ff7b25", "#92a8d1", "#88b04b"];

export default function Charts({ questions, selectedCategory }) {
  const categoryCounts = useMemo(() => {
    const map = new Map();
    questions.forEach((q) => {
      map.set(q.category, (map.get(q.category) || 0) + 1);
    });
    return Array.from(map, ([category, count]) => ({ category, count }));
  }, [questions]);

  const difficultyCounts = useMemo(() => {
    const map = new Map();
    questions.forEach((q) => {
      map.set(q.difficulty, (map.get(q.difficulty) || 0) + 1);
    });
    return Array.from(map, ([difficulty, count]) => ({ difficulty, count }));
  }, [questions]);

  const filteredCategoryCounts =
    selectedCategory === "All"
      ? categoryCounts
      : categoryCounts.filter((d) => d.category === selectedCategory);

  const filteredDifficultyCounts =
    selectedCategory === "All"
      ? difficultyCounts
      : difficultyCounts.map((d) => ({
          ...d,
          count: questions.filter(
            (q) => q.category === selectedCategory && q.difficulty === d.difficulty
          ).length,
        }));

  const filteredQuestions =
    selectedCategory === "All"
      ? []
      : questions.filter((q) => q.category === selectedCategory);

  return (
    <div className="app-wrapper">
      <div className="visuals">
        {/* Category Bar Chart */}
        <div className="chart-card category-chart">
          <h2 className="chart-title">Questions by Category</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart data={filteredCategoryCounts} margin={{ bottom: 80 }}>
              <XAxis
                dataKey="category"
                angle={-40}
                textAnchor="end"
                interval={0}
                height={90}
                tick={{ fontSize: 12, whiteSpace: "normal", width: 100 }}
              />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="count" fill="#6b5b95" name="Questions" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Difficulty Pie Chart overlapping */}
        <div className="chart-card difficulty-chart">
          <h2 className="chart-title">Questions by Difficulty</h2>
          <ResponsiveContainer width="100%" height={400}>
            <PieChart>
              <Pie
                data={filteredDifficultyCounts}
                dataKey="count"
                nameKey="difficulty"
                outerRadius={120}
                label
              >
                {filteredDifficultyCounts.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Questions list */}
      {selectedCategory !== "All" && (
        <section className="questions-section">
          <h2 className="chart-title">Questions in "{selectedCategory}"</h2>
          <ul className="list">
            {filteredQuestions.map((q, i) => (
              <li className="q-item" key={i}>
                <strong>Q{i + 1}:</strong> {q.question}
                <div className="meta">
                  Difficulty:{" "}
                  {q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1)}
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
