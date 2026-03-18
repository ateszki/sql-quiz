"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

type TableData = {
  name: string;
  columns: string[];
  rows: string[][];
};

type Slide = {
  title: string;
  prompt: string;
  table?: TableData;
  tables?: TableData[];
  query?: string;
  note?: string;
  options: string[];
  answer: number;
  explanation: string;
};

const slides: Slide[] = [
  {
    title: "Question 1",
    prompt: "Which query returns only the stores whose total sales amount is greater than 300?",
    table: {
      name: "sales",
      columns: ["store", "category", "amount"],
      rows: [
        ["A", "Books", "100"],
        ["A", "Books", "150"],
        ["A", "Games", "200"],
        ["B", "Books", "300"],
        ["B", "Games", "100"],
      ],
    },
    options: [
      `SELECT store\nFROM sales\nWHERE SUM(amount) > 300\nGROUP BY store;`,
      `SELECT store\nFROM sales\nGROUP BY store\nHAVING SUM(amount) > 300;`,
      `SELECT store\nFROM sales\nHAVING SUM(amount) > 300\nGROUP BY store;`,
      `SELECT DISTINCT store\nFROM sales\nWHERE amount > 300;`,
    ],
    answer: 1,
    explanation: "HAVING filters grouped results after aggregation. Both store A and store B qualify.",
  },
  {
    title: "Question 2",
    prompt: "What is returned by this query?",
    tables: [
      {
        name: "customers",
        columns: ["customer_id", "name"],
        rows: [
          ["1", "Ana"],
          ["2", "Ben"],
          ["3", "Carla"],
        ],
      },
      {
        name: "orders",
        columns: ["order_id", "customer_id", "total"],
        rows: [
          ["101", "1", "50"],
          ["102", "1", "80"],
          ["103", "2", "40"],
        ],
      },
    ],
    query: `SELECT c.name, o.total\nFROM customers c\nLEFT JOIN orders o\n  ON c.customer_id = o.customer_id;`,
    options: [
      `Only Ana and Ben, because Carla has no orders`,
      `Ana appears twice, Ben once, Carla once with NULL total`,
      `One row per customer only`,
      `The query fails because LEFT JOIN requires matches on both sides`,
    ],
    answer: 1,
    explanation: "A LEFT JOIN returns all rows from the left table. Carla appears with NULL because she has no matching order.",
  },
  {
    title: "Question 3",
    prompt: "What rank is assigned to player D by this query?",
    table: {
      name: "scores",
      columns: ["player", "score"],
      rows: [
        ["A", "90"],
        ["B", "80"],
        ["C", "80"],
        ["D", "70"],
      ],
    },
    query: `SELECT player, score,\n       RANK() OVER (ORDER BY score DESC) AS rnk\nFROM scores;`,
    options: ["3", "4", "2", "1"],
    answer: 1,
    explanation: "RANK() skips numbers after ties. The ranks are 1, 2, 2, 4.",
  },
  {
    title: "Question 4",
    prompt: "Which query returns the latest order per customer in Snowflake?",
    table: {
      name: "orders",
      columns: ["order_id", "customer_id", "order_ts"],
      rows: [["...", "...", "..."]],
    },
    options: [
      `SELECT order_id, customer_id, order_ts\nFROM orders\nWHERE ROW_NUMBER() OVER (\n  PARTITION BY customer_id\n  ORDER BY order_ts DESC\n) = 1;`,
      `SELECT order_id, customer_id, order_ts\nFROM orders\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY customer_id\n  ORDER BY order_ts DESC\n) = 1;`,
      `SELECT order_id, customer_id, MAX(order_ts)\nFROM orders;`,
      `SELECT DISTINCT customer_id, order_id, order_ts\nFROM orders\nORDER BY order_ts DESC;`,
    ],
    answer: 1,
    explanation: "In Snowflake, QUALIFY is used to filter rows after window functions are computed.",
  },
  {
    title: "Question 5",
    prompt: "What does this query return?",
    table: {
      name: "orders",
      columns: ["order_id", "status"],
      rows: [
        ["1", "SHIPPED"],
        ["2", "PENDING"],
        ["3", "SHIPPED"],
        ["4", "NULL"],
      ],
    },
    query: `SELECT COUNT(*)\nFROM orders\nWHERE status <> 'SHIPPED';`,
    options: ["3", "2", "1", "0"],
    answer: 2,
    explanation: "Only PENDING matches. The NULL row is not counted because comparisons with NULL do not evaluate to true.",
  },
  {
    title: "Question 6",
    prompt: "What is the purpose of the CTE in this query?",
    query: `WITH dept_totals AS (\n  SELECT department_id, COUNT(*) AS emp_count\n  FROM employees\n  GROUP BY department_id\n)\nSELECT department_id\nFROM dept_totals\nWHERE emp_count >= 5;`,
    options: [
      `It updates the employees table before filtering`,
      `It creates a temporary result set with employee counts by department`,
      `It permanently stores the aggregated results in a new table`,
      `It removes duplicate departments before counting`,
    ],
    answer: 1,
    explanation: "A CTE creates a named temporary result set that can be referenced by the main query.",
  },
  {
    title: "Question 7",
    prompt: "Which query returns one row per array element in Snowflake?",
    table: {
      name: "events",
      columns: ["id", "items"],
      rows: [["1", '["pen", "book", "eraser"]']],
    },
    note: "Assume items is a VARIANT array.",
    options: [
      `SELECT id, items\nFROM events;`,
      `SELECT id, value\nFROM events, FLATTEN(input => items);`,
      `SELECT id, UNNEST(items)\nFROM events;`,
      `SELECT id, ARRAY_TO_STRING(items)\nFROM events;`,
    ],
    answer: 1,
    explanation: "FLATTEN expands elements from an array or nested structure into separate rows in Snowflake.",
  },
  {
    title: "Question 8",
    prompt: "Which query returns the latest order per customer in Snowflake?",
    table: {
      name: "orders",
      columns: ["order_id", "customer_id", "order_ts"],
      rows: [["...", "...", "..."]],
    },
    options: [
      `SELECT order_id, customer_id, order_ts\nFROM orders\nWHERE ROW_NUMBER() OVER (\n  PARTITION BY customer_id\n  ORDER BY order_ts DESC\n) = 1;`,
      `SELECT order_id, customer_id, order_ts\nFROM orders\nQUALIFY ROW_NUMBER() OVER (\n  PARTITION BY customer_id\n  ORDER BY order_ts DESC\n) = 1;`,
      `SELECT order_id, customer_id, MAX(order_ts)\nFROM orders;`,
      `SELECT DISTINCT customer_id, order_id, order_ts\nFROM orders\nORDER BY order_ts DESC;`,
    ],
    answer: 1,
    explanation: "Snowflake supports QUALIFY for filtering results produced by window functions.",
  },
];

function Badge({ children }: { children: React.ReactNode }) {
  return <span className="badge">{children}</span>;
}

function SqlBlock({ children }: { children: React.ReactNode }) {
  return (
    <pre className="sql-block">
      <code>{children}</code>
    </pre>
  );
}

function DataTable({ table }: { table: TableData }) {
  return (
    <div className="table-shell">
      <div className="table-title">{table.name}</div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              {table.columns.map((col) => (
                <th key={col}>{col}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, idx) => (
              <tr key={idx}>
                {row.map((cell, cidx) => (
                  <td key={cidx}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Button({
  children,
  onClick,
  variant = "solid",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: "solid" | "outline";
}) {
  return (
    <button className={`btn ${variant === "outline" ? "btn-outline" : "btn-solid"}`} onClick={onClick}>
      {children}
    </button>
  );
}

export default function QuizPresentation() {
  const [index, setIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);

  const goPrev = () => {
    setIndex((i) => Math.max(i - 1, 0));
    setShowAnswer(false);
  };

  const goNext = () => {
    setIndex((i) => Math.min(i + 1, slides.length - 1));
    setShowAnswer(false);
  };

  const toggleFullscreen = async () => {
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") goNext();
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === " " || e.key === "Enter") {
        e.preventDefault();
        setShowAnswer((v) => !v);
      }
      if (e.key.toLowerCase() === "f") {
        e.preventDefault();
        toggleFullscreen();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const slide = slides[index];
  const correctLetter = String.fromCharCode(65 + slide.answer);

  return (
    <main className="page">
      <div className="wrap">
        <header className="topbar">
          <div>
            <Badge>SQL + Snowflake Quiz</Badge>
            <h1>{slide.title}</h1>
            <p className="muted">Question {index + 1} of {slides.length}</p>
          </div>
          <div className="help">
            <div>Present mode ready</div>
            <div>← → navigate · Space/Enter answer · F fullscreen</div>
          </div>
        </header>

        <section className="card">
          <div className="content-grid">
            <div className="left-col">
              <div>
                <h2>Prompt</h2>
                <p className="prompt">{slide.prompt}</p>
                {slide.note && <p className="note">{slide.note}</p>}
              </div>

              {slide.table && <DataTable table={slide.table} />}

              {slide.tables && (
                <div className="table-grid">
                  {slide.tables.map((table) => (
                    <DataTable key={table.name} table={table} />
                  ))}
                </div>
              )}

              {slide.query && (
                <div>
                  <div className="section-label">Query</div>
                  <SqlBlock>{slide.query}</SqlBlock>
                </div>
              )}
            </div>

            <div className="right-col">
              <div className="section-label">Options</div>
              <div className="options-list">
                {slide.options.map((opt, i) => {
                  const letter = String.fromCharCode(65 + i);
                  const isCorrect = i === slide.answer;
                  const looksLikeSql = opt.includes("SELECT") || opt.includes("WITH ");

                  return (
                    <motion.div
                      key={i}
                      layout
                      className={`option-card ${showAnswer && isCorrect ? "option-correct" : ""}`}
                    >
                      <div className="option-head">
                        <div className={`option-letter ${showAnswer && isCorrect ? "option-letter-correct" : ""}`}>
                          {letter}
                        </div>
                        {showAnswer && isCorrect && <Badge>Correct answer</Badge>}
                      </div>
                      {looksLikeSql ? <SqlBlock>{opt}</SqlBlock> : <p className="option-text">{opt}</p>}
                    </motion.div>
                  );
                })}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {showAnswer && (
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 12 }}
                className="answer-box"
              >
                <div className="section-label answer-label">Answer</div>
                <div className="answer-letter">{correctLetter}</div>
                <p className="answer-text">{slide.explanation}</p>
              </motion.div>
            )}
          </AnimatePresence>

          <footer className="controls">
            <Button variant="outline" onClick={goPrev}>Previous</Button>
            <div className="controls-right">
              <Button variant="outline" onClick={toggleFullscreen}>Fullscreen</Button>
              <Button onClick={() => setShowAnswer((v) => !v)}>{showAnswer ? "Hide Answer" : "Show Answer"}</Button>
              <Button variant="outline" onClick={goNext}>Next</Button>
            </div>
          </footer>
        </section>
      </div>
    </main>
  );
}
