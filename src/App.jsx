import React, { useEffect, useState } from "react";

export default function App() {
  // --- persisted state ---
  const [settings, setSettings] = useState(() => {
    try {
      const s = localStorage.getItem("bb_settings_v1");
      return s ? JSON.parse(s) : null;
    } catch {
      return null;
    }
  });
  const [expenses, setExpenses] = useState(() => {
    try {
      const e = localStorage.getItem("bb_expenses_v1");
      return e ? JSON.parse(e) : [];
    } catch {
      return [];
    }
  });
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem("bb_theme_v1") || "neon";
    } catch {
      return "neon";
    }
  });

  // --- modal form state (questions) ---
  const [showModal, setShowModal] = useState(() => (settings ? false : true));
  const [currency, setCurrency] = useState("NGN");
  const [duration, setDuration] = useState("Monthly");
  const [income, setIncome] = useState("");
  const [savePct, setSavePct] = useState(10);
  const [lifestyle, setLifestyle] = useState("At home (low spend)");
  const [extraBehavior, setExtraBehavior] = useState("Save it");

  // --- small UI states for dashboard inputs ---
  const [addAmount, setAddAmount] = useState("");
  const [addCategory, setAddCategory] = useState("Food");
  const [addNote, setAddNote] = useState("");

  // Categories used for allocations and tracking
  const baseCategories = ["Savings", "Food", "Transport", "School", "Fun", "Essentials"];
  
  const currencies = {
    NGN: { label: "₦", name: "NGN (Naira)" },
    USD: { label: "$", name: "USD (Dollar)" },
    GBP: { label: "£", name: "GBP (Pound)" },
    EUR: { label: "€", name: "EUR (Euro)" },
    KES: { label: "KSH", name: "KES (Kenya Shilling)" },
    GHS: { label: "GHC", name: "GHS (Ghana Cedi)" },
  };

  // Fixed: Moved themes object outside of render
  const themes = {
    neon: {
      bg: "linear-gradient(135deg, #0f0f23 0%, #1a1a2e 50%, #16213e 100%)",
      card: "rgba(255,255,255,0.05)",
      text: "#e6f1ff",
      accent: "#00f5ff",
      accent2: "#ff2a6d",
      accent3: "#05d9e8",
      shadow: "0 8px 32px rgba(0, 245, 255, 0.1)",
      border: "rgba(0, 245, 255, 0.2)"
    },
    aurora: {
      bg: "linear-gradient(135deg, #0c0c2e 0%, #1d2b3a 50%, #2d1b3a 100%)",
      card: "rgba(255,255,255,0.04)",
      text: "#f0f8ff",
      accent: "#9d4edd",
      accent2: "#ff6b6b",
      accent3: "#4cc9f0",
      shadow: "0 8px 32px rgba(157, 78, 221, 0.15)",
      border: "rgba(157, 78, 221, 0.2)"
    },
    forest: {
      bg: "linear-gradient(135deg, #0d1b1e 0%, #1b2f33 50%, #22333b 100%)",
      card: "rgba(255,255,255,0.03)",
      text: "#e8f4f8",
      accent: "#2a9d8f",
      accent2: "#e9c46a",
      accent3: "#f4a261",
      shadow: "0 8px 32px rgba(42, 157, 143, 0.1)",
      border: "rgba(42, 157, 143, 0.2)"
    }
  };

  // Fixed: Safe theme access
  const currentTheme = themes[theme] || themes.neon;

  // Save persisted values when changed
  useEffect(() => {
    try {
      localStorage.setItem("bb_expenses_v1", JSON.stringify(expenses));
    } catch {}
  }, [expenses]);

  useEffect(() => {
    try {
      localStorage.setItem("bb_theme_v1", theme);
    } catch {}
  }, [theme]);

  useEffect(() => {
    try {
      if (settings) localStorage.setItem("bb_settings_v1", JSON.stringify(settings));
    } catch {}
  }, [settings]);

  // --- helper: determine personality from answers ---
  function determinePersonality({ savePct, lifestyle, extraBehavior }) {
    if (extraBehavior === "Invest / Start business") return "Hustle";
    if (savePct >= 25) return "Saver";
    if (lifestyle.includes("eat out") || extraBehavior === "Spend it") return "Social";
    return "Balanced";
  }

  // --- allocation templates by personality (percentages) ---
  const allocationTemplates = {
    Saver: {
      Savings: null,
      Food: 25,
      Transport: 15,
      School: 15,
      Fun: 10,
      Essentials: 35,
    },
    Balanced: {
      Savings: null,
      Food: 28,
      Transport: 15,
      School: 12,
      Fun: 15,
      Essentials: 30,
    },
    Social: {
      Savings: null,
      Food: 35,
      Transport: 15,
      School: 10,
      Fun: 25,
      Essentials: 15,
    },
    Hustle: {
      Savings: null,
      Food: 20,
      Transport: 12,
      School: 8,
      Fun: 10,
      Growth: 25,
      Essentials: 25,
    },
  };

  // --- generate budget allocation object based on settings --- 
  function generateAllocation(settingsObj) {
    const { income, savePct, personality } = settingsObj;
    const template = allocationTemplates[personality] || allocationTemplates["Balanced"];
    const clone = { ...template };
    clone.Savings = savePct;
    const otherKeys = Object.keys(clone).filter((k) => k !== "Savings");
    let otherTotalPct = otherKeys.reduce((s, k) => s + (clone[k] || 0), 0);
    const totalNow = savePct + otherTotalPct;
    const scale = (100 - savePct) / (otherTotalPct || 1);
    const final = {};
    final.Savings = Math.round((savePct) * 100) / 100;
    otherKeys.forEach((k) => {
      final[k] = Math.round((clone[k] * scale) * 100) / 100;
    });
    const amounts = {};
    Object.keys(final).forEach((k) => {
      amounts[k] = Math.round((final[k] / 100) * income);
    });
    return { percents: final, amounts };
  }

  // --- handle quiz submit (modal) ---
  function handleQuizSubmit(e) {
    e.preventDefault();
    const inc = Number(income);
    if (!inc || inc <= 0) {
      alert("Enter a valid income/allowance amount for the selected duration.");
      return;
    }
    const chosen = {
      currency,
      duration,
      income: inc,
      savePct,
      lifestyle,
      extraBehavior,
    };
    const personality = determinePersonality(chosen);
    chosen.personality = personality;
    const { percents, amounts } = generateAllocation(chosen);
    chosen.generated = { percents, amounts, generatedAt: new Date().toISOString() };
    setSettings(chosen);
    setShowModal(false);
  }

  // --- expense add in dashboard (category must exist) ---
  function handleAddExpense() {
    const amt = Number(addAmount);
    if (!amt || amt <= 0) return alert("Enter a valid expense amount.");
    if (!settings) return alert("Generate your budget first.");
    const validCats = Object.keys(settings.generated.amounts);
    const catName = validCats.includes(addCategory) ? addCategory : "Others";
    const ex = {
      id: Date.now(),
      amount: Math.round(amt),
      category: catName,
      note: addNote.trim(),
      date: new Date().toLocaleDateString(),
    };
    setExpenses((s) => [ex, ...s]);
    setAddAmount("");
    setAddNote("");
  }

  // --- computed values for dashboard display ---
  const totalSpent = expenses.reduce((s, e) => s + e.amount, 0);
  const generatedAmounts = settings ? settings.generated.amounts : {};
  const remaining = settings ? Math.round(settings.income - totalSpent) : 0;

  // chart totals by category (spending so far)
  const trackedCategories = settings ? Object.keys(generatedAmounts) : baseCategories;
  const spentByCategory = trackedCategories.map((cat) =>
    expenses.filter((e) => e.category === cat).reduce((s, x) => s + x.amount, 0)
  );

  // --- utility: export JSON ---
  function exportJSON() {
    const data = { settings, expenses };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "budgetbuddy_export.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  // clear all data
  function clearAll() {
    if (!confirm("Clear budget settings, expenses, and restart?")) return;
    setSettings(null);
    setExpenses([]);
    setShowModal(true);
    localStorage.removeItem("bb_settings_v1");
    localStorage.removeItem("bb_expenses_v1");
  }

  // cycle through themes
  function cycleTheme() {
    const themeOrder = ["neon", "aurora", "forest"];
    const currentIndex = themeOrder.indexOf(theme);
    const nextIndex = (currentIndex + 1) % themeOrder.length;
    setTheme(themeOrder[nextIndex]);
  }

  // Fixed: Personality badge styles
  const personalityStyles = {
    Saver: { background: "linear-gradient(45deg, #10b981, #059669)", color: "#000" },
    Balanced: { background: "linear-gradient(45deg, #3b82f6, #1d4ed8)", color: "#fff" },
    Social: { background: "linear-gradient(45deg, #f59e0b, #d97706)", color: "#000" },
    Hustle: { background: "linear-gradient(45deg, #8b5cf6, #7c3aed)", color: "#fff" },
  };

  // Fixed: UI styles with safe theme access - MOBILE RESPONSIVE
  const styles = {
    page: {
      minHeight: "100vh",
      padding: "16px 12px",
      background: currentTheme.bg,
      color: currentTheme.text,
      fontFamily: "'Inter', 'SF Pro Display', -apple-system, BlinkMacSystemFont, sans-serif",
      display: "flex",
      justifyContent: "center",
      boxSizing: "border-box",
      position: "relative",
      overflow: "hidden",
      margin: 0,
    },
    container: {
      width: "100%",
      maxWidth: 1200,
      display: "flex",
      flexDirection: "column",
      gap: 16,
      position: "relative",
      zIndex: 2,
    },
    header: { 
      display: "flex", 
      flexDirection: "column",
      gap: 12,
      padding: "12px 0",
    },
    headerTop: {
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "flex-start",
      gap: 12,
      flexWrap: "wrap",
    },
    headerActions: {
      display: "flex", 
      gap: 8, 
      alignItems: "center",
      flexWrap: "wrap",
    },
    title: { 
      fontSize: "clamp(24px, 5vw, 32px)", 
      fontWeight: 800,
      background: `linear-gradient(45deg, ${currentTheme.accent}, ${currentTheme.accent2})`,
      WebkitBackgroundClip: "text",
      WebkitTextFillColor: "transparent",
      backgroundClip: "text",
      letterSpacing: "-0.02em",
      lineHeight: 1.2,
    },
    subtitle: { 
      color: `${currentTheme.text}aa`, 
      fontSize: "clamp(12px, 3vw, 14px)",
      marginTop: 4,
      fontWeight: 500,
    },
    card: {
      background: currentTheme.card,
      padding: "clamp(16px, 4vw, 24px)",
      borderRadius: 16,
      boxShadow: currentTheme.shadow,
      border: `1px solid ${currentTheme.border}`,
      backdropFilter: "blur(10px)",
      transition: "all 0.3s ease",
      width: "100%",
      boxSizing: "border-box",
    },
    input: { 
      padding: "12px 14px", 
      borderRadius: 12, 
      border: `1px solid ${currentTheme.border}`,
      background: "rgba(255,255,255,0.05)",
      color: currentTheme.text,
      fontSize: 14,
      transition: "all 0.2s ease",
      width: "100%",
      boxSizing: "border-box",
    },
    btn: { 
      background: `linear-gradient(45deg, ${currentTheme.accent}, ${currentTheme.accent2})`, 
      color: "#000", 
      padding: "12px 20px", 
      borderRadius: 12, 
      border: "none", 
      cursor: "pointer", 
      fontWeight: 700,
      fontSize: 14,
      transition: "all 0.3s ease",
      whiteSpace: "nowrap",
    },
    ghost: { 
      background: "transparent", 
      border: `1px solid ${currentTheme.border}`, 
      padding: "10px 16px", 
      borderRadius: 12, 
      cursor: "pointer",
      color: currentTheme.text,
      fontSize: 14,
      transition: "all 0.3s ease",
      whiteSpace: "nowrap",
    },
    list: { 
      display: "flex", 
      flexDirection: "column", 
      gap: 8, 
      maxHeight: 400, 
      overflow: "auto",
      paddingRight: 8,
    },
    rowItem: { 
      display: "flex", 
      justifyContent: "space-between", 
      alignItems: "center", 
      padding: 12, 
      borderRadius: 12, 
      background: "rgba(255,255,255,0.02)",
      border: `1px solid ${currentTheme.border}20`,
      transition: "all 0.2s ease",
      flexWrap: "wrap",
      gap: 8,
    },
    modalBg: { 
      position: "fixed", 
      inset: 0, 
      background: "rgba(2,6,23,0.95)", 
      display: "flex", 
      justifyContent: "center", 
      alignItems: "center", 
      zIndex: 9999,
      backdropFilter: "blur(8px)",
      padding: "12px",
      boxSizing: "border-box",
    },
    modalCard: { 
      width: "100%",
      maxWidth: "600px",
      maxHeight: "90vh",
      borderRadius: 20, 
      padding: "clamp(20px, 4vw, 28px)", 
      background: currentTheme.card,
      border: `1px solid ${currentTheme.border}`,
      backdropFilter: "blur(20px)",
      overflow: "auto",
      boxSizing: "border-box",
    },
    allocationCard: {
      minWidth: "140px",
      flex: "1 1 140px",
      background: "rgba(255,255,255,0.02)",
      padding: "16px",
      borderRadius: 12,
      border: `1px solid ${currentTheme.border}30`,
      transition: "all 0.3s ease",
      textAlign: "center",
    },
    personalityBadge: {
      padding: "6px 12px",
      borderRadius: 20,
      fontSize: 12,
      fontWeight: 700,
      textTransform: "uppercase",
      letterSpacing: "0.05em",
    },
    expenseForm: {
      display: "flex",
      flexDirection: "column",
      gap: 12,
      width: "100%",
    },
    expenseFormRow: {
      display: "flex",
      gap: 12,
      alignItems: "center",
      flexWrap: "wrap",
      width: "100%",
    },
    expenseInput: {
      flex: "1 1 120px",
      minWidth: "120px",
    },
    gridContainer: {
      display: "grid",
      gridTemplateColumns: "1fr",
      gap: 16,
    },
    allocationGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: 12,
    }
  };

  // Check if mobile
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  // small helper showing currency label
  const curLabel = (code) => (currencies[code] ? currencies[code].label : "");

  // --- Render ---
  return (
    <div style={styles.page}>
      {/* Fixed background to cover entire screen */}
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: currentTheme.bg,
        zIndex: 0,
      }} />
      
      {/* Animated background elements */}
      <div style={{
        position: "fixed",
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        background: `radial-gradient(circle at 20% 80%, ${currentTheme.accent}10 0%, transparent 50%),
                    radial-gradient(circle at 80% 20%, ${currentTheme.accent2}10 0%, transparent 50%)`,
        zIndex: 1,
      }} />
      
      <div style={styles.container}>
        {/* header */}
        <div style={styles.header}>
          <div style={styles.headerTop}>
            <div style={{flex: 1}}>
              <div style={styles.title}>BudgetBuddy</div>
              <div style={styles.subtitle}>AI-Powered Personal Budgeting • SDG 12 Responsible Consumption</div>
            </div>
            <div style={styles.headerActions}>
              <button style={styles.ghost} onClick={cycleTheme}>🎨</button>
              <button style={styles.ghost} onClick={exportJSON}>📥</button>
              <button style={styles.ghost} onClick={clearAll}>🔄</button>
              {settings && (
                <button style={styles.btn} onClick={() => setShowModal(true)}>✏️</button>
              )}
            </div>
          </div>
        </div>

        {/* If no settings generated yet, prompt to open modal */}
        {!settings && (
          <div style={{ ...styles.card, textAlign: "center", padding: "40px 20px" }}>
            <div style={{ fontSize: "clamp(20px, 5vw, 28px)", fontWeight: 800, marginBottom: 16 }}>Create Your Smart Budget</div>
            <div style={{ color: `${currentTheme.text}aa`, marginBottom: 24, fontSize: "clamp(14px, 3vw, 16px)" }}>
              Answer 6 quick questions and let AI generate the perfect budget for your personality
            </div>
            <button style={styles.btn} onClick={() => setShowModal(true)}>Start Budget Quiz 🚀</button>
          </div>
        )}

        {/* Settings summary & allocations */}
        {settings && (
          <>
            <div style={{ ...styles.card }}>
              <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "center", gap: 12 }}>
                <div>
                  <div style={{ fontWeight: 700, fontSize: "clamp(16px, 4vw, 20px)", display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {currencies[settings.currency].name} • {settings.duration} Budget
                    <span style={{ ...styles.personalityBadge, ...personalityStyles[settings.personality] }}>
                      {settings.personality}
                    </span>
                  </div>
                  <div style={{ color: `${currentTheme.text}aa`, fontSize: 14, marginTop: 4 }}>
                    Generated on {new Date(settings.generated.generatedAt).toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </div>
                </div>

                <div style={{ textAlign: isMobile ? "left" : "right" }}>
                  <div style={{ color: currentTheme.accent3, fontWeight: 800, fontSize: "clamp(20px, 5vw, 28px)" }}>
                    {curLabel(settings.currency)}{settings.income.toLocaleString()}
                  </div>
                  <div style={{ color: `${currentTheme.text}aa`, fontSize: 14 }}>Total income</div>
                </div>
              </div>
            </div>

            {/* allocations row */}
            <div style={{ ...styles.card }}>
              <div style={styles.allocationGrid}>
                {Object.entries(settings.generated.amounts).map(([k, v]) => (
                  <div key={k} style={styles.allocationCard}>
                    <div style={{ fontSize: 14, color: `${currentTheme.text}aa`, marginBottom: 8 }}>{k}</div>
                    <div style={{ fontWeight: 800, fontSize: "clamp(16px, 4vw, 20px)", marginBottom: 4 }}>{curLabel(settings.currency)}{v.toLocaleString()}</div>
                    <div style={{ color: currentTheme.accent3, fontWeight: 700 }}>{settings.generated.percents[k]}%</div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}

        {/* Add expense form (only when settings exist) */}
        {settings && (
          <div style={{ ...styles.card }}>
            <div style={styles.expenseForm}>
              <div style={styles.expenseFormRow}>
                <input
                  style={{ ...styles.input, ...styles.expenseInput }}
                  type="number"
                  placeholder={`Amount (${curLabel(settings.currency)})`}
                  value={addAmount}
                  onChange={(e) => setAddAmount(e.target.value)}
                />
                <select style={{ ...styles.input, ...styles.expenseInput }} value={addCategory} onChange={(e) => setAddCategory(e.target.value)}>
                  {Object.keys(settings.generated.amounts).map((c) => <option key={c}>{c}</option>)}
                  <option>Others</option>
                </select>
                <input 
                  style={{ ...styles.input, flex: "2 1 200px" }} 
                  placeholder="What was this for? (optional)" 
                  value={addNote} 
                  onChange={(e) => setAddNote(e.target.value)} 
                />
              </div>
              <button style={styles.btn} onClick={handleAddExpense}>+ Add Expense</button>
            </div>
          </div>
        )}

        {/* list + chart */}
        {settings && (
          <div style={styles.gridContainer}>
            <div style={{ ...styles.card }}>
              <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "center", gap: 8, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>Recent Expenses</div>
                <div style={{ color: `${currentTheme.text}aa` }}>
                  Total spent: <strong style={{ color: currentTheme.accent3 }}>{curLabel(settings.currency)}{totalSpent.toLocaleString()}</strong>
                </div>
              </div>
              <div style={styles.list}>
                {expenses.length === 0 && (
                  <div style={{ textAlign: "center", padding: 40, color: `${currentTheme.text}aa` }}>
                    No expenses yet — add your first expense above to start tracking!
                  </div>
                )}
                {expenses.map((e) => (
                  <div key={e.id} style={styles.rowItem}>
                    <div style={{ display: "flex", gap: 12, alignItems: "center", flex: 1 }}>
                      <div style={{ 
                        background: `linear-gradient(45deg, ${currentTheme.accent}, ${currentTheme.accent2})`, 
                        color: "#000",
                        padding: "8px 12px",
                        borderRadius: 10,
                        fontWeight: 800,
                        fontSize: 14,
                        minWidth: "80px",
                        textAlign: "center"
                      }}>
                        {curLabel(settings.currency)}{e.amount}
                      </div>
                      <div style={{ flex: 1 }}>
                        <div style={{ fontWeight: 700, fontSize: 15 }}>{e.category}</div>
                        {e.note && <div style={{ color: `${currentTheme.text}aa`, fontSize: 13 }}>{e.note}</div>}
                      </div>
                    </div>
                    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                      <div style={{ color: `${currentTheme.text}aa`, fontSize: 13 }}>{e.date}</div>
                      <button 
                        style={{ 
                          ...styles.ghost, 
                          color: currentTheme.accent2,
                          padding: "6px 10px",
                          border: "none",
                          background: "rgba(255,255,255,0.05)"
                        }} 
                        onClick={() => setExpenses((s) => s.filter((x) => x.id !== e.id))}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div style={{ ...styles.card }}>
              <div style={{ display: "flex", flexDirection: isMobile ? "column" : "row", justifyContent: "space-between", alignItems: isMobile ? "flex-start" : "center", gap: 8, marginBottom: 16 }}>
                <div style={{ fontWeight: 700, fontSize: 18 }}>Spending Analysis</div>
                <div style={{ color: `${currentTheme.text}aa` }}>
                  Budget: {curLabel(settings.currency)}{settings.income.toLocaleString()}
                </div>
              </div>
              <div style={{ marginTop: 10, width: "100%" }}>
                <ChartSVG totals={spentByCategory} labels={trackedCategories} theme={currentTheme} isMobile={isMobile} />
                <div style={{ 
                  marginTop: 20, 
                  padding: 16, 
                  background: "rgba(255,255,255,0.02)", 
                  borderRadius: 12,
                  border: `1px solid ${remaining >= 0 ? currentTheme.accent : currentTheme.accent2}30`,
                  textAlign: "center"
                }}>
                  <div style={{ fontSize: 13, color: `${currentTheme.text}aa` }}>Remaining Balance</div>
                  <div style={{ 
                    fontWeight: 800, 
                    fontSize: "clamp(18px, 4vw, 24px)", 
                    color: remaining >= 0 ? currentTheme.accent3 : currentTheme.accent2,
                    marginTop: 4
                  }}>
                    {curLabel(settings.currency)}{(remaining >= 0 ? remaining : -remaining).toLocaleString()}
                  </div>
                  <div style={{ fontSize: 12, color: `${currentTheme.text}aa`, marginTop: 4 }}>
                    {remaining >= 0 ? "💰 You're on track!" : "⚠️ You've overspent"}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* footer */}
        <div style={{ textAlign: "center", color: `${currentTheme.text}66`, fontSize: 12, padding: "20px 0" }}>
          Built with ❤️ for responsible consumption • SDG 12 • All data saved locally in your browser
        </div>
      </div>

      {/* --- Modal for quiz (popup) --- */}
      {showModal && (
        <div style={styles.modalBg}>
          <div style={styles.modalCard}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, gap: 12 }}>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: "clamp(18px, 4vw, 24px)", fontWeight: 800, marginBottom: 4 }}>Create Your Budget Profile</div>
                <div style={{ color: `${currentTheme.text}aa`, fontSize: 14 }}>Answer 6 questions to generate your personalized budget</div>
              </div>
              <button 
                style={{ 
                  ...styles.ghost, 
                  padding: "8px 12px",
                  border: `1px solid ${currentTheme.border}`,
                  flexShrink: 0,
                }} 
                onClick={() => { setShowModal(false); }}
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleQuizSubmit} style={{ display: "flex", flexDirection: "column", gap: 20 }}>
              {/* Q1 Currency */}
              <div>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>1) Choose your currency</div>
                <select 
                  value={currency} 
                  onChange={(e) => setCurrency(e.target.value)} 
                  style={{ ...styles.input, width: "100%" }}
                >
                  <option value="NGN">₦ — NGN (Naira)</option>
                  <option value="USD">$ — USD (Dollar)</option>
                  <option value="GBP">£ — GBP (Pound)</option>
                  <option value="EUR">€ — EUR (Euro)</option>
                  <option value="KES">KSH — KES (Kenya)</option>
                  <option value="GHS">GHC — GHS (Ghana)</option>
                </select>
              </div>

              {/* Q2 Duration */}
              <div>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>2) Budget duration</div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  {["Weekly", "Monthly", "Yearly"].map((d) => (
                    <button 
                      key={d} 
                      type="button" 
                      onClick={() => setDuration(d)} 
                      style={{ 
                        ...(duration === d ? styles.btn : styles.ghost),
                        flex: "1 1 100px",
                        padding: "12px 8px",
                        fontSize: 14,
                      }}
                    >
                      {d}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q3 Income */}
              <div>
                <div style={{ fontWeight: 700, marginBottom: 8 }}>3) What's your total income for this period?</div>
                <div style={{ display: "flex", gap: 8, alignItems: "center", flexWrap: "wrap" }}>
                  <div style={{ 
                    background: currentTheme.accent, 
                    color: "#000",
                    padding: "12px 16px",
                    borderRadius: 12,
                    fontWeight: 700,
                    minWidth: "60px",
                    textAlign: "center",
                    flexShrink: 0,
                  }}>
                    {currencies[currency].label}
                  </div>
                  <input 
                    value={income} 
                    onChange={(e) => setIncome(e.target.value)} 
                    placeholder="e.g., 50000" 
                    style={{ ...styles.input, flex: 1, minWidth: "150px" }} 
                    type="number" 
                  />
                </div>
              </div>

              {/* Q4 Save % */}
              <div>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>
                  4) Savings goal: <span style={{ color: currentTheme.accent3 }}>{savePct}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="50" 
                  value={savePct} 
                  onChange={(e) => setSavePct(Number(e.target.value))} 
                  style={{ width: "100%", height: 8, borderRadius: 4, background: currentTheme.border }}
                />
                <div style={{ display: "flex", justifyContent: "space-between", color: `${currentTheme.text}aa`, fontSize: 12, marginTop: 8 }}>
                  <span>Spend more</span>
                  <span>Save more</span>
                </div>
              </div>

              {/* Q5 Lifestyle */}
              <div>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>5) Which describes your lifestyle?</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
                  {["At home (low spend)", "I eat out often", "I commute a lot", "Balanced lifestyle"].map((opt) => (
                    <button 
                      key={opt} 
                      type="button" 
                      onClick={() => setLifestyle(opt)} 
                      style={lifestyle === opt ? styles.btn : styles.ghost}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Q6 Extra behavior */}
              <div>
                <div style={{ fontWeight: 700, marginBottom: 12 }}>6) When you have extra money, you usually:</div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr", gap: 8 }}>
                  {["Save it", "Spend it", "Invest / Start business", "Share / Donate"].map((opt) => (
                    <button 
                      key={opt} 
                      type="button" 
                      onClick={() => setExtraBehavior(opt)} 
                      style={extraBehavior === opt ? styles.btn : styles.ghost}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ display: "flex", gap: 12, justifyContent: "flex-end", marginTop: 16, flexWrap: "wrap" }}>
                <button type="button" onClick={() => { setShowModal(false); }} style={styles.ghost}>
                  Cancel
                </button>
                <button type="submit" style={styles.btn}>
                  Generate My Budget 🚀
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/* Enhanced SVG chart component */
function ChartSVG({ totals = [], labels = [], theme, isMobile }) {
  const max = Math.max(...totals, 1);
  const w = isMobile ? 350 : 520;
  const h = isMobile ? 150 : 180;
  const padding = isMobile ? 20 : 30;
  const barW = (w - padding * 2) / labels.length - (isMobile ? 8 : 12);
  const colors = [theme.accent, theme.accent2, theme.accent3, "#f59e0b", "#10b981", "#8b5cf6"];
  
  return (
    <svg viewBox={`0 0 ${w} ${h}`} style={{ width: "100%", height: isMobile ? 150 : 180 }}>
      <rect x="0" y="0" width={w} height={h} fill="transparent" />
      
      {/* Grid lines */}
      {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => (
        <line 
          key={i}
          x1={padding} 
          x2={w - padding} 
          y1={padding + ratio * (h - padding * 2)} 
          y2={padding + ratio * (h - padding * 2)} 
          stroke={theme.border}
          strokeWidth="1"
          strokeDasharray="2,2"
          opacity="0.3"
        />
      ))}
      
      {labels.map((lab, i) => {
        const v = totals[i] || 0;
        const barH = (v / max) * (h - padding * 2);
        const x = padding + i * (barW + (isMobile ? 8 : 12));
        const y = h - padding - barH;
        return (
          <g key={i}>
            <rect 
              x={x} 
              y={y} 
              width={barW} 
              height={barH} 
              rx="6" 
              fill={colors[i % colors.length]} 
              opacity={v === 0 ? 0.25 : 0.8}
            />
            <text 
              x={x + barW / 2} 
              y={h - 6} 
              fontSize={isMobile ? 9 : 11} 
              fill={`${theme.text}aa`} 
              textAnchor="middle"
              fontWeight="500"
            >
              {lab}
            </text>
            {v > 0 && (
              <text 
                x={x + barW / 2} 
                y={y - 6} 
                fontSize={isMobile ? 9 : 11} 
                fill={theme.text} 
                textAnchor="middle"
                fontWeight="700"
              >
                {v}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
