const state = {
  lang: localStorage.getItem("ccarp-lang") || "en",
  appView: "study",
  activeDomain: null,
  mode: "map",
  studyMode: "logic",
  query: "",
  detailId: null,
  mockTest: null,
};

const domainColors = {
  d1: "#f59e0b",
  d2: "#22c55e",
  d3: "#38bdf8",
  d4: "#a78bfa",
  d5: "#fb7185",
  d6: "#2dd4bf",
  d7: "#f472b6",
};

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const understood = new Set(
  JSON.parse(localStorage.getItem("ccarp-understood") || "[]")
);

const practiceProgress = JSON.parse(
  localStorage.getItem("ccarp-practice") || "{}"
);

let catalog;
let practiceQuestions;

const copy = {
  en: {
    learningMap: "Learning map",
    mapTitle: "How CCAR-P fits together",
    principleTitle: "The 39 exam principles",
    understood: "understood",
    showPrinciples: "Show principles",
    showMap: "Show map",
    coreRule: "Core rule",
    markUnderstood: "Mark understood",
    markedUnderstood: "Marked understood",
    searchPlaceholder: "Search 39 principles",
    source: "Source",
    logicMap: "Logic map",
    details: "Details",
    connect: "Decision path",
    principle: "principle",
    practice: "Practice this principle",
    question: "Scenario question",
    chooseAnswer: "Choose the best answer",
    checkAnswer: "Check answer",
    tryAgain: "Try again",
    correct: "Correct",
    incorrect: "Not quite",
    yourAnswer: "Your answer",
    correctAnswer: "Best answer",
    learnReview: "Learn & review",
    mockTest: "Mock Test",
    mockIntroTitle: "CCAR-P Mock Test",
    mockIntroText: "Take a 39-question practice exam based on the original scenario questions included in this study aid. Answers and explanations appear after you submit.",
    mockQuestionCount: "39 questions · No timer",
    mockStart: "Start mock test",
    mockQuestion: "Question",
    mockAnswered: "answered",
    mockPrevious: "Previous",
    mockNext: "Next",
    mockSubmit: "Submit test",
    mockSubmitted: "Submit and see results",
    mockUnanswered: "unanswered",
    mockScore: "Your score",
    mockRetake: "Start a new test",
    mockReview: "Answer review",
    mockSelected: "Your answer",
    mockCorrectAnswer: "Correct answer",
    mockNoAnswer: "No answer selected",
    mockQuestionSources: "External practice references",
    mockSourceNote: "This mock test uses the app's original question bank; questions from these external pages are not reproduced here.",
  },
  vi: {
    learningMap: "Bản đồ học",
    mapTitle: "CCAR-P liên kết như thế nào",
    principleTitle: "39 nguyên tắc của kỳ thi",
    understood: "đã hiểu",
    showPrinciples: "Xem nguyên tắc",
    showMap: "Xem bản đồ",
    coreRule: "Nguyên tắc cốt lõi",
    markUnderstood: "Đánh dấu đã hiểu",
    markedUnderstood: "Đã đánh dấu hiểu",
    searchPlaceholder: "Tìm 39 nguyên tắc",
    source: "Nguồn",
    logicMap: "Bản đồ logic",
    details: "Chi tiết",
    connect: "Luồng quyết định",
    principle: "nguyên tắc",
    practice: "Luyện tập nguyên tắc này",
    question: "Câu hỏi tình huống",
    chooseAnswer: "Chọn đáp án phù hợp nhất",
    checkAnswer: "Kiểm tra đáp án",
    tryAgain: "Thử lại",
    correct: "Chính xác",
    incorrect: "Chưa đúng",
    yourAnswer: "Lựa chọn của bạn",
    correctAnswer: "Đáp án phù hợp nhất",
    learnReview: "Học & ôn tập",
    mockTest: "Mock Test",
    mockIntroTitle: "Bài thi thử CCAR-P",
    mockIntroText: "Làm bài thi thử gồm 39 câu hỏi tình huống gốc có trong ứng dụng. Đáp án và giải thích sẽ hiện sau khi nộp bài.",
    mockQuestionCount: "39 câu · Không giới hạn thời gian",
    mockStart: "Bắt đầu thi thử",
    mockQuestion: "Câu",
    mockAnswered: "đã trả lời",
    mockPrevious: "Câu trước",
    mockNext: "Câu tiếp",
    mockSubmit: "Nộp bài",
    mockSubmitted: "Nộp bài và xem kết quả",
    mockUnanswered: "chưa trả lời",
    mockScore: "Điểm của bạn",
    mockRetake: "Tạo bài thi mới",
    mockReview: "Xem lại đáp án",
    mockSelected: "Lựa chọn của bạn",
    mockCorrectAnswer: "Đáp án đúng",
    mockNoAnswer: "Chưa chọn đáp án",
    mockQuestionSources: "Nguồn luyện tập bên ngoài",
    mockSourceNote: "Mock Test này dùng ngân hàng câu hỏi gốc của ứng dụng; không sao chép câu hỏi từ các trang bên ngoài.",
  },
};

const logicMaps = {
  d1: [
    {
      id: "constraints",
      en: "Identify hard constraints",
      vi: "Xác định ràng buộc cứng",
      detail_en: "Residency, compliance, cloud, availability, cost and SLA.",
      detail_vi: "Residency, tuân thủ, cloud, khả dụng, chi phí và SLA.",
      principles: ["d1-p5", "d1-p6"],
    },
    {
      id: "decomposition",
      en: "Split the work",
      vi: "Chia công việc",
      detail_en: "Claude handles language; systems enforce rules; humans approve high-stakes calls.",
      detail_vi: "Claude xử lý ngôn ngữ; hệ thống thực thi quy tắc; con người phê duyệt quyết định rủi ro cao.",
      principles: ["d1-p1", "d1-p2"],
    },
    {
      id: "pattern",
      en: "Choose the simplest pattern",
      vi: "Chọn pattern đơn giản nhất",
      detail_en: "Augmented LLM → workflow → agent; Skills package reusable work.",
      detail_vi: "Augmented LLM → workflow → agent; Skill đóng gói công việc tái sử dụng.",
      principles: ["d1-p3"],
    },
    {
      id: "controls",
      en: "Add only necessary controls",
      vi: "Chỉ thêm cơ chế cần thiết",
      detail_en: "Bound agents, checkpoint orchestrators, validate synthesis and gate irreversible actions.",
      detail_vi: "Giới hạn agent, checkpoint orchestrator, kiểm tra tổng hợp và đặt cổng cho hành động không đảo ngược.",
      principles: ["d1-p4", "d1-p5"],
    },
  ],
  d2: [
    {
      id: "measurement",
      en: "Measure the failure",
      vi: "Đo lỗi cụ thể",
      detail_en: "Quality gap, missing prompt instruction, context pressure or excessive reasoning cost.",
      detail_vi: "Khoảng cách chất lượng, chỉ dẫn prompt thiếu, áp lực context hoặc chi phí reasoning.",
      principles: ["d2-p2", "d2-p4", "d2-p6"],
    },
    {
      id: "model",
      en: "Choose model tier",
      vi: "Chọn model tier",
      detail_en: "Sonnet first; increase or decrease tier only by a pre-set evaluation.",
      detail_vi: "Bắt đầu với Sonnet; lên hoặc xuống tier chỉ theo eval đặt ngưỡng trước.",
      principles: ["d2-p1"],
    },
    {
      id: "prompt",
      en: "Use the lightest fix",
      vi: "Dùng cách sửa nhẹ nhất",
      detail_en: "Improve scope and format, add examples or reasoning only when measured need appears.",
      detail_vi: "Cải thiện phạm vi/định dạng, thêm ví dụ hoặc reasoning khi eval cho thấy cần.",
      principles: ["d2-p2", "d2-p3"],
    },
    {
      id: "economics",
      en: "Control context economics",
      vi: "Kiểm soát kinh tế context",
      detail_en: "Compose progressively, cache static prefixes and price the full session.",
      detail_vi: "Nạp context lũy tiến, cache phần tĩnh và tính ngân sách cho toàn phiên.",
      principles: ["d2-p4", "d2-p5", "d2-p6"],
    },
  ],
  d3: [
    {
      id: "identify",
      en: "Trace the constraint",
      vi: "Xác định ràng buộc",
      detail_en: "Identify whether retrieval, tools, auth, monitoring or reliability is binding.",
      detail_vi: "Xác định retrieval, tool, auth, monitoring hay độ tin cậy đang là nút thắt.",
      principles: ["d3-p3", "d3-p4", "d3-p8"],
    },
    {
      id: "authorize",
      en: "Authorize and least-privilege",
      vi: "Phân quyền và least privilege",
      detail_en: "Verify server-side identity and inject only authorized scopes into tool calls.",
      detail_vi: "Xác minh danh tính phía server và chỉ truyền scope được phép vào tool call.",
      principles: ["d3-p1", "d3-p2"],
    },
    {
      id: "connect",
      en: "Select integration mechanism",
      vi: "Chọn cơ chế tích hợp",
      detail_en: "Choose direct tools, MCP, retrieval or progressive discovery by reuse and context needs.",
      detail_vi: "Chọn tool trực tiếp, MCP, retrieval hay khám phá lũy tiến theo tái sử dụng và context.",
      principles: ["d3-p5", "d3-p6", "d3-p7"],
    },
    {
      id: "reliability",
      en: "Make production reliable",
      vi: "Đảm bảo vận hành tin cậy",
      detail_en: "Use retries, timeouts, fallbacks and traces that match the observed failure mechanism.",
      detail_vi: "Dùng retry, timeout, fallback và trace đúng với cơ chế lỗi quan sát được.",
      principles: ["d3-p4", "d3-p8"],
    },
  ],
  d4: [
    {
      id: "process",
      en: "Derive eval from business process",
      vi: "Xây eval từ quy trình nghiệp vụ",
      detail_en: "Use real inputs and the exact decision or outcome affected by the system.",
      detail_vi: "Dùng input thực tế và quyết định/kết quả cụ thể bị hệ thống tác động.",
      principles: ["d4-p2"],
    },
    {
      id: "coverage",
      en: "Test every failure dimension",
      vi: "Kiểm thử mọi chiều lỗi",
      detail_en: "Measure quality, grounding, safety, latency, cost and regression coverage.",
      detail_vi: "Đo chất lượng, grounding, an toàn, latency, chi phí và độ bao phủ hồi quy.",
      principles: ["d4-p1"],
    },
    {
      id: "experiment",
      en: "Compare one variable at a time",
      vi: "So sánh từng biến một",
      detail_en: "Use matched cases, a pre-specified metric and segment-level interpretation.",
      detail_vi: "Dùng case tương đương, metric định trước và phân tích theo từng phân khúc.",
      principles: ["d4-p3", "d4-p4"],
    },
    {
      id: "optimize",
      en: "Isolate, optimize and release",
      vi: "Cô lập, tối ưu và release",
      detail_en: "Use traces to find the root cause, then control cost and gate model changes by eval.",
      detail_vi: "Dùng trace tìm nguyên nhân gốc, rồi kiểm soát chi phí và gate đổi model bằng eval.",
      principles: ["d4-p5", "d4-p6", "d4-p7"],
    },
  ],
  d5: [
    {
      id: "risk",
      en: "Identify risks and entry points",
      vi: "Xác định rủi ro và điểm đầu vào",
      detail_en: "Rank threats across input, retrieval, tools, model output and logs.",
      detail_vi: "Xếp hạng đe dọa qua input, retrieval, tool, output model và log.",
      principles: ["d5-p2", "d5-p3", "d5-p6"],
    },
    {
      id: "place",
      en: "Place the guardrail",
      vi: "Đặt guardrail đúng vị trí",
      detail_en: "Screen input, constrain tools and verify output at the point misuse occurs.",
      detail_vi: "Lọc input, giới hạn tool và kiểm chứng output tại điểm xảy ra lạm dụng.",
      principles: ["d5-p1"],
    },
    {
      id: "gate",
      en: "Gate by stakes",
      vi: "Đặt cổng theo mức rủi ro",
      detail_en: "Require human approval for irreversible or high-stakes actions.",
      detail_vi: "Cần phê duyệt con người cho hành động không đảo ngược hoặc rủi ro cao.",
      principles: ["d5-p4"],
    },
    {
      id: "evidence",
      en: "Produce compliance evidence",
      vi: "Tạo bằng chứng tuân thủ",
      detail_en: "Turn obligations into controls, owners, logs and living evidence.",
      detail_vi: "Biến nghĩa vụ thành control, người sở hữu, log và bằng chứng sống.",
      principles: ["d5-p5", "d5-p6"],
    },
  ],
  d6: [
    {
      id: "commit",
      en: "Make commitments traceable",
      vi: "Làm cam kết truy vết được",
      detail_en: "Every SLA and requirement must trace to evidence and realistic operating conditions.",
      detail_vi: "Mỗi SLA và yêu cầu phải truy về bằng chứng và điều kiện vận hành thực tế.",
      principles: ["d6-p1"],
    },
    {
      id: "decision",
      en: "Record the decision",
      vi: "Ghi lại quyết định",
      detail_en: "Capture context, stakeholders, rejected options, consequences and rollback.",
      detail_vi: "Ghi ngữ cảnh, stakeholder, phương án bị loại, hệ quả và rollback.",
      principles: ["d6-p2"],
    },
    {
      id: "handoff",
      en: "Handoff operational capability",
      vi: "Bàn giao năng lực vận hành",
      detail_en: "A new team must be able to operate, troubleshoot and safely change the system.",
      detail_vi: "Team mới phải có thể vận hành, xử lý sự cố và thay đổi hệ thống an toàn.",
      principles: ["d6-p3"],
    },
  ],
  d7: [
    {
      id: "package",
      en: "Package the proven workflow",
      vi: "Đóng gói workflow đã chứng minh",
      detail_en: "Package Skills, hooks, subagents, commands and MCP with versions and rollout controls.",
      detail_vi: "Đóng gói Skill, hook, subagent, command và MCP kèm version và cơ chế rollout.",
      principles: ["d7-p1"],
    },
    {
      id: "configure",
      en: "Configure the least privilege",
      vi: "Cấu hình quyền hẹp nhất",
      detail_en: "Allow reads and planning before writes; approve destructive or external actions.",
      detail_vi: "Cho phép đọc/lập kế hoạch trước khi ghi; phê duyệt hành động phá hủy hoặc ra ngoài.",
      principles: ["d7-p2"],
    },
    {
      id: "account",
      en: "Keep human accountability",
      vi: "Giữ trách nhiệm của con người",
      detail_en: "Name an owner who can explain, review, test and be accountable for every change.",
      detail_vi: "Chỉ định người sở hữu có thể giải thích, review, test và chịu trách nhiệm từng thay đổi.",
      principles: ["d7-p3"],
    },
  ],
};

async function init() {
  const [catalogResponse, practiceResponse] = await Promise.all([
    fetch("./data/principles.json"),
    fetch("./data/practice.json"),
  ]);
  if (!catalogResponse.ok) throw new Error("Could not load principle data");
  if (!practiceResponse.ok) throw new Error("Could not load practice questions");
  catalog = await catalogResponse.json();
  const questions = await practiceResponse.json();
  practiceQuestions = new Map(questions.map((question) => [question.id, question]));
  validatePracticeCoverage();
  setLanguage(state.lang);
  renderDomainList();
  renderMap();
  updateProgress();
  bindEvents();
}

function validatePracticeCoverage() {
  const missing = catalog.principles
    .filter((principle) => !practiceQuestions.has(principle.id))
    .map((principle) => principle.id);
  if (missing.length) {
    throw new Error(`Missing practice questions for: ${missing.join(", ")}`);
  }
}

function bindEvents() {
  $$("[data-app-view]").forEach((button) => {
    button.addEventListener("click", () => setAppView(button.dataset.appView));
  });

  $$(".language-switch button").forEach((button) => {
    button.addEventListener("click", () => setLanguage(button.dataset.lang));
  });

  $("#searchInput").addEventListener("input", (event) => {
    state.query = event.target.value.trim().toLowerCase();
    if (state.query) {
      setMode("principles");
      renderPrinciples();
    } else if (state.mode === "principles") {
      renderPrinciples();
    }
  });

  $("#modeButton").addEventListener("click", () => {
    setMode(state.mode === "map" ? "principles" : "map");
  });

  $("#homeButton").addEventListener("click", () => {
    setAppView("study");
    state.activeDomain = null;
    state.query = "";
    $("#searchInput").value = "";
    setMode("map");
    renderDomainList();
  });

  $("#closePanel").addEventListener("click", closePanel);
  $("#rootNode").addEventListener("click", () => {
    state.activeDomain = null;
    renderDomainList();
  });
}

function setLanguage(lang) {
  state.lang = lang;
  localStorage.setItem("ccarp-lang", lang);
  $$(".language-switch button").forEach((button) => {
    button.classList.toggle("active", button.dataset.lang === lang);
  });
  $("#searchInput").placeholder = copy[lang].searchPlaceholder;
  $("#sourceLink").textContent = copy[lang].source;
  $("[data-app-view='study']").textContent = copy[lang].learnReview;
  $("[data-app-view='mock']").textContent = copy[lang].mockTest;
  if (lang === "vi") {
    $('[data-flow="first"]').textContent = "Thiết kế & tích hợp";
    $('[data-flow="second"]').textContent = "Prompt & đo lường";
    $('[data-flow="third"]').textContent = "Quản trị hệ thống";
    $('[data-flow="fourth"]').textContent = "Bàn giao & vận hành";
  } else {
    $('[data-flow="first"]').textContent = "Design & integrate";
    $('[data-flow="second"]').textContent = "Prompt & measure";
    $('[data-flow="third"]').textContent = "Govern the system";
    $('[data-flow="fourth"]').textContent = "Deliver & operate";
  }
  $("#viewEyebrow").textContent =
    state.mode === "map" ? copy[lang].learningMap : "CCAR-P";
  $("#viewTitle").textContent =
    state.mode === "map"
      ? copy[lang].mapTitle
      : copy[lang].principleTitle;
  $("#modeButton").textContent =
    state.mode === "map" ? copy[lang].showPrinciples : copy[lang].showMap;
  if (catalog) {
    renderDomainList();
    renderMap();
    if (state.mode === "principles") renderPrinciples();
    if (state.appView === "mock") renderMockTest();
    if (state.detailId && $("#detailPanel").classList.contains("open")) {
      openPrinciple(state.detailId);
    }
  }
}

function setAppView(view) {
  state.appView = view;
  $("#studyLayout").hidden = view !== "study";
  $("#mockTestView").hidden = view !== "mock";
  $("#searchInput").closest(".search").hidden = view !== "study";
  document.body.classList.toggle("mock-mode", view === "mock");
  $$("[data-app-view]").forEach((button) => {
    const active = button.dataset.appView === view;
    button.classList.toggle("active", active);
    if (active) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (view === "mock") renderMockTest();
}

function startMockTest() {
  const questionIds = [...practiceQuestions.keys()];
  for (let index = questionIds.length - 1; index > 0; index -= 1) {
    const otherIndex = Math.floor(Math.random() * (index + 1));
    [questionIds[index], questionIds[otherIndex]] =
      [questionIds[otherIndex], questionIds[index]];
  }
  state.mockTest = {
    questionIds,
    answers: {},
    currentIndex: 0,
    submitted: false,
  };
  renderMockTest();
}

function renderMockTest() {
  if (!catalog || !practiceQuestions) return;
  const container = $("#mockTestView");
  const text = copy[state.lang];

  if (!state.mockTest) {
    container.innerHTML = `
      <div class="mock-intro">
        <span class="eyebrow">${text.mockTest}</span>
        <h1>${text.mockIntroTitle}</h1>
        <p>${text.mockIntroText}</p>
        <div class="mock-meta">${text.mockQuestionCount}</div>
        <button class="mock-primary" type="button" data-mock-start>${text.mockStart}</button>
        <section class="mock-sources">
          <h2>${text.mockQuestionSources}</h2>
          <p>${text.mockSourceNote}</p>
          <ul>
            <li><a href="https://www.timolabs.dev/assets/pdf/ccar-p-practice-test.pdf" target="_blank" rel="noreferrer">CCAR-P practice test · Timo Labs</a></li>
            <li><a href="https://camnangai.com/trac-nghiem/claude-solution-design" target="_blank" rel="noreferrer">Claude Solution Design · Cẩm Nang AI</a></li>
          </ul>
        </section>
      </div>`;
    $("[data-mock-start]").addEventListener("click", startMockTest);
    return;
  }

  if (state.mockTest.submitted) {
    renderMockResults(container, text);
    return;
  }

  const { questionIds, answers, currentIndex } = state.mockTest;
  const id = questionIds[currentIndex];
  const question = practiceQuestions.get(id).question;
  const answeredCount = Object.keys(answers).length;
  container.innerHTML = `
    <div class="mock-test">
      <div class="mock-test-header">
        <div>
          <span class="eyebrow">${text.mockTest}</span>
          <h1>${text.mockQuestion} ${currentIndex + 1} / ${questionIds.length}</h1>
        </div>
        <span class="mock-progress">${answeredCount} ${text.mockAnswered}</span>
      </div>
      <div class="mock-test-grid">
        <section class="mock-question-card">
          <p class="mock-question-text">${question[state.lang]}</p>
          <div class="practice-options" role="group" aria-label="${text.chooseAnswer}">
            ${question.options.map((option, index) => {
              const selected = answers[id] === index;
              return `
                <button type="button" class="practice-option mock-option ${selected ? "selected" : ""}" data-mock-option="${index}" aria-pressed="${selected}">
                  <span class="option-letter">${String.fromCharCode(65 + index)}</span>
                  <span>${option[state.lang]}</span>
                </button>`;
            }).join("")}
          </div>
          <div class="mock-controls">
            <button type="button" class="mock-secondary" data-mock-previous ${currentIndex === 0 ? "disabled" : ""}>← ${text.mockPrevious}</button>
            ${currentIndex === questionIds.length - 1
              ? `<button type="button" class="mock-primary" data-mock-submit>${text.mockSubmitted}</button>`
              : `<button type="button" class="mock-secondary" data-mock-next>${text.mockNext} →</button>`}
          </div>
        </section>
        <aside class="mock-question-nav">
          <strong>${answeredCount} / ${questionIds.length} ${text.mockAnswered}</strong>
          <div class="mock-number-grid">
            ${questionIds.map((questionId, index) => `
              <button type="button" class="${answers[questionId] !== undefined ? "answered" : ""} ${index === currentIndex ? "current" : ""}" data-mock-jump="${index}" aria-label="${text.mockQuestion} ${index + 1}" aria-current="${index === currentIndex ? "step" : "false"}">${index + 1}</button>
            `).join("")}
          </div>
          <button type="button" class="mock-finish" data-mock-submit>${text.mockSubmit}</button>
        </aside>
      </div>
    </div>`;

  $$("[data-mock-option]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mockTest.answers[id] = Number(button.dataset.mockOption);
      renderMockTest();
    });
  });
  $("[data-mock-previous]").addEventListener("click", () => {
    if (state.mockTest.currentIndex > 0) state.mockTest.currentIndex -= 1;
    renderMockTest();
  });
  const nextButton = $("[data-mock-next]");
  if (nextButton) {
    nextButton.addEventListener("click", () => {
      state.mockTest.currentIndex += 1;
      renderMockTest();
    });
  }
  $$("[data-mock-jump]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mockTest.currentIndex = Number(button.dataset.mockJump);
      renderMockTest();
    });
  });
  $$("[data-mock-submit]").forEach((button) => {
    button.addEventListener("click", () => {
      state.mockTest.submitted = true;
      renderMockTest();
    });
  });
}

function renderMockResults(container, text) {
  const { questionIds, answers } = state.mockTest;
  const correctCount = questionIds.filter((id) =>
    answers[id] === practiceQuestions.get(id).question.answer
  ).length;
  const answeredCount = Object.keys(answers).length;
  container.innerHTML = `
    <div class="mock-results">
      <div class="mock-result-summary">
        <span class="eyebrow">${text.mockTest}</span>
        <h1>${text.mockScore}: ${correctCount} / ${questionIds.length}</h1>
        <p>${answeredCount} ${text.mockAnswered} · ${questionIds.length - answeredCount} ${text.mockUnanswered}</p>
        <button type="button" class="mock-primary" data-mock-retake>${text.mockRetake}</button>
      </div>
      <h2>${text.mockReview}</h2>
      <div class="mock-review-list">
        ${questionIds.map((id, index) => {
          const question = practiceQuestions.get(id).question;
          const selected = answers[id];
          const isCorrect = selected === question.answer;
          return `
            <article class="mock-review-card ${selected === undefined ? "unanswered" : isCorrect ? "correct" : "incorrect"}">
              <span class="mock-review-kicker">${text.mockQuestion} ${index + 1} · ${id.toUpperCase()}</span>
              <h3>${question[state.lang]}</h3>
              <p><strong>${text.mockSelected}:</strong> ${selected === undefined ? text.mockNoAnswer : question.options[selected][state.lang]}</p>
              <p><strong>${text.mockCorrectAnswer}:</strong> ${question.options[question.answer][state.lang]}</p>
              <p class="mock-explanation">${question.explanation[state.lang]}</p>
            </article>`;
        }).join("")}
      </div>
    </div>`;
  $("[data-mock-retake]").addEventListener("click", startMockTest);
}

function setMode(mode) {
  state.mode = mode;
  $("#mapView").hidden = mode !== "map";
  $("#principleView").hidden = mode !== "principles";
  setLanguage(state.lang);
  if (mode === "map") renderMap();
  if (mode === "principles") renderPrinciples();
}

function domainTitle(domain) {
  return state.lang === "vi" ? domain.title_vi : domain.title_en;
}

function principleTitle(principle) {
  return state.lang === "vi" ? principle.title_vi : principle.title;
}

function principleBody(principle) {
  return state.lang === "vi" ? principle.body_vi : principle.body;
}

function renderDomainList() {
  const list = $("#domainList");
  list.innerHTML = catalog.domains.map((domain) => {
    const count = catalog.principles.filter((item) => item.domain === domain.id).length;
    const understoodCount = catalog.principles.filter(
      (item) => item.domain === domain.id && understood.has(item.id)
    ).length;
    return `
      <button class="domain-button ${state.activeDomain === domain.id ? "active" : ""}" type="button" data-domain="${domain.id}">
        <span class="swatch" style="background:var(--${domain.id})"></span>
        <span>
          <strong>${domain.id.toUpperCase()} · ${domainTitle(domain)}</strong>
          <small>${domain.weight}% · ${understoodCount}/${count}</small>
        </span>
        <span class="count">${domain.weight}%</span>
      </button>`;
  }).join("");

  $$(".domain-button").forEach((button) => {
    button.addEventListener("click", () => {
      state.activeDomain = button.dataset.domain;
      state.studyMode = "logic";
      setMode("principles");
    });
  });
}

function renderMap() {
  if (!catalog) return;
  const container = $("#domainNodes");
  container.innerHTML = "";

  const positions = window.innerWidth <= 640
    ? [
        [50, 6], [50, 18], [50, 30],
        [50, 42], [50, 54], [50, 66],
        [50, 78],
      ]
    : [
        [12, 12], [50, 12],
        [12, 39], [88, 39],
        [12, 72], [88, 72],
        [50, 70],
      ];

  catalog.domains.forEach((domain, index) => {
    const [left, top] = positions[index];
    const node = document.createElement("button");
    node.type = "button";
    node.className = "domain-node";
    node.dataset.domain = domain.id;
    node.style.setProperty("--node", `var(--${domain.id})`);
    node.style.left = `${left}%`;
    node.style.top = `${top}%`;
    const count = catalog.principles.filter((item) => item.domain === domain.id).length;
    node.innerHTML = `
      <strong>${domain.id.toUpperCase()} · ${domainTitle(domain)}</strong>
      <span>${domain.weight}% · ${count} ${state.lang === "vi" ? "nguyên tắc" : "principles"}</span>`;
    node.addEventListener("click", () => {
      state.activeDomain = domain.id;
      state.studyMode = "logic";
      setMode("principles");
      renderDomainList();
    });
    container.appendChild(node);
  });

  requestAnimationFrame(drawMapLinks);
}

function drawMapLinks() {
  const svg = $("#mapLinks");
  const map = $(".map-view");
  const root = $("#rootNode");
  const nodes = $$(".domain-node");
  const mapRect = map.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${mapRect.width} ${mapRect.height}`);
  svg.innerHTML = "";

  const rootRect = root.getBoundingClientRect();
  const rootX = rootRect.left - mapRect.left + rootRect.width / 2;
  const rootY = rootRect.top - mapRect.top + rootRect.height / 2;

  nodes.forEach((node) => {
    const rect = node.getBoundingClientRect();
    const x = rect.left - mapRect.left + rect.width / 2;
    const y = rect.top - mapRect.top + rect.height / 2;
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", `M ${rootX} ${rootY} C ${(rootX + x) / 2} ${rootY}, ${(rootX + x) / 2} ${y}, ${x} ${y}`);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", domainColors[node.dataset.domain]);
    path.setAttribute("stroke-opacity", ".55");
    path.setAttribute("stroke-width", "1.5");
    svg.appendChild(path);
  });
}

function renderPrinciples() {
  const container = $("#principleView");
  let principles = catalog.principles;

  if (state.activeDomain) {
    principles = principles.filter((item) => item.domain === state.activeDomain);
  }

  if (state.query) {
    principles = principles.filter((item) => {
      const haystack = [
        item.title,
        item.body,
        item.title_vi,
        item.body_vi,
      ].join(" ").toLowerCase();
      return haystack.includes(state.query);
    });
  }

  const domain = catalog.domains.find((item) => item.id === state.activeDomain);
  $("#viewEyebrow").textContent = domain ? domain.id.toUpperCase() : "CCAR-P";
  $("#viewTitle").textContent = domain
    ? domainTitle(domain)
    : copy[state.lang].principleTitle;

  if (!principles.length) {
    container.innerHTML = `<div class="principle-card"><h3>${state.lang === "vi" ? "Không tìm thấy nguyên tắc" : "No principles found"}</h3></div>`;
    return;
  }

  if (domain && !state.query) {
    container.innerHTML = `
      <div class="study-tabs" role="tablist" aria-label="${copy[state.lang].connect}">
        <button type="button" class="${state.studyMode === "logic" ? "active" : ""}" data-study-mode="logic">${copy[state.lang].logicMap}</button>
        <button type="button" class="${state.studyMode === "cards" ? "active" : ""}" data-study-mode="cards">${copy[state.lang].details}</button>
      </div>
      <div id="domainLogicView" ${state.studyMode === "logic" ? "" : "hidden"}></div>
      <div class="principle-cards" id="principleCards" ${state.studyMode === "cards" ? "" : "hidden"}></div>`;

    $$(".study-tabs [data-study-mode]").forEach((button) => {
      button.addEventListener("click", () => {
        state.studyMode = button.dataset.studyMode;
        renderPrinciples();
      });
    });

    renderDomainLogic(domain, principles);
  } else {
    container.innerHTML = `<div class="principle-cards"></div>`;
  }

  const cardsContainer = $("#principleCards") || container.querySelector(".principle-cards");
  cardsContainer.innerHTML = principles.map((principle) => {
    const domainForItem = catalog.domains.find((item) => item.id === principle.domain);
    const done = understood.has(principle.id);
    return `
      <article class="principle-card" style="--node:var(--${principle.domain})" data-principle="${principle.id}">
        <span class="card-domain">${principle.domain.toUpperCase()} · ${principle.number}</span>
        <button class="understood ${done ? "done" : ""}" type="button" data-understood="${principle.id}" title="${copy[state.lang].understood}">${done ? "✓" : ""}</button>
        <h3>${principleTitle(principle)}</h3>
        <p>${shorten(principleBody(principle), 230)}</p>
      </article>`;
  }).join("");

  $$(".principle-card").forEach((card) => {
    card.addEventListener("click", (event) => {
      if (event.target.matches("[data-understood]")) return;
      openPrinciple(card.dataset.principle);
    });
  });

  $$("[data-understood]").forEach((button) => {
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      toggleUnderstood(button.dataset.understood);
    });
  });
}

function renderDomainLogic(domain, principles) {
  const view = $("#domainLogicView");
  if (!view) return;

  const nodes = logicMaps[domain.id] || [];
  view.innerHTML = `
    <div class="domain-logic-summary">
      <span>${domain.id.toUpperCase()} · ${domain.weight}%</span>
      <strong>${state.lang === "vi" ? "Luồng tư duy" : "Thinking flow"}</strong>
      <p>${state.lang === "vi" ? domain.summary_vi : domain.summary_en}</p>
    </div>
    <div class="logic-canvas" id="logicCanvas">
      <svg id="logicLinks" aria-hidden="true"></svg>
      <div class="logic-nodes" id="logicNodes"></div>
    </div>`;

  const nodeContainer = $("#logicNodes");
  nodes.forEach((node, index) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "logic-node";
    button.style.setProperty("--node", `var(--${domain.id})`);
    button.dataset.principle = node.principles[0];
    button.innerHTML = `
      <span class="logic-index">${index + 1}</span>
      <strong>${state.lang === "vi" ? node.vi : node.en}</strong>
      <small>${state.lang === "vi" ? node.detail_vi : node.detail_en}</small>
      <em>${node.principles.length} ${state.lang === "vi"
        ? "nguyên tắc"
        : `${copy[state.lang].principle}${node.principles.length > 1 ? "s" : ""}`}</em>`;
    button.addEventListener("click", () => openPrinciple(node.principles[0]));
    nodeContainer.appendChild(button);
  });

  requestAnimationFrame(drawDomainLogicLinks);
}

function drawDomainLogicLinks() {
  const canvas = $("#logicCanvas");
  const svg = $("#logicLinks");
  if (!canvas || !svg) return;

  const rect = canvas.getBoundingClientRect();
  svg.setAttribute("viewBox", `0 0 ${rect.width} ${rect.height}`);
  svg.innerHTML = "";

  const nodes = $$("#logicNodes .logic-node");
  nodes.forEach((node, index) => {
    if (index === nodes.length - 1) return;
    const first = node.getBoundingClientRect();
    const second = nodes[index + 1].getBoundingClientRect();
    const stacked = second.top > first.top + first.height / 2;
    let startX;
    let startY;
    let endX;
    let endY;
    let pathData;

    if (stacked) {
      startX = first.left - rect.left + first.width / 2;
      startY = first.bottom - rect.top;
      endX = second.left - rect.left + second.width / 2;
      endY = second.top - rect.top;
      pathData = `M ${startX} ${startY} C ${startX} ${(startY + endY) / 2}, ${endX} ${(startY + endY) / 2}, ${endX} ${endY}`;
    } else {
      startX = first.right - rect.left;
      startY = first.top - rect.top + first.height / 2;
      endX = second.left - rect.left;
      endY = second.top - rect.top + second.height / 2;
      pathData = `M ${startX} ${startY} C ${(startX + endX) / 2} ${startY}, ${(startX + endX) / 2} ${endY}, ${endX} ${endY}`;
    }

    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", pathData);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", getComputedStyle(node).getPropertyValue("--node").trim());
    path.setAttribute("stroke-opacity", ".75");
    path.setAttribute("stroke-width", "2");
    svg.appendChild(path);
  });
}

function shorten(text, limit) {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit).replace(/\s+\S*$/, "")}…`;
}

function openPrinciple(id) {
  state.detailId = id;
  const principle = catalog.principles.find((item) => item.id === id);
  const domain = catalog.domains.find((item) => item.id === principle.domain);
  const done = understood.has(id);
  const question = practiceQuestions.get(id);
  $("#detailContent").innerHTML = `
    <span class="detail-kicker">${domain.id.toUpperCase()} · ${domain.weight}% · ${principle.number}/${catalog.principles.filter((item) => item.domain === principle.domain).length}</span>
    <h2>${principleTitle(principle)}</h2>
    <div class="detail-body">${principleBody(principle)}</div>
    <div class="detail-rule">
      <strong>${copy[state.lang].coreRule}</strong>
      ${state.lang === "vi" ? domain.summary_vi : domain.summary_en}
    </div>
    <section class="practice-box" id="practiceBox">
      <div class="practice-heading">
        <span class="practice-kicker">${copy[state.lang].practice}</span>
        <span class="practice-count">1 ${state.lang === "vi" ? "câu hỏi mới" : "original question"}</span>
      </div>
      <h3>${copy[state.lang].question}</h3>
      <p class="practice-question">${question.question[state.lang]}</p>
      <div class="practice-options" role="group" aria-label="${copy[state.lang].chooseAnswer}">
        ${question.question.options.map((option, index) => {
          const progress = practiceProgress[id] || {};
          const selected = progress.selected === index;
          const isAnswer = progress.checked && question.question.answer === index;
          const isWrongSelection = progress.checked && selected && !isAnswer;
          return `
            <button type="button" class="practice-option ${selected ? "selected" : ""} ${isAnswer ? "right" : ""} ${isWrongSelection ? "wrong" : ""}" data-option="${index}" aria-pressed="${selected}">
              <span class="option-letter">${String.fromCharCode(65 + index)}</span>
              <span>${option[state.lang]}</span>
            </button>`;
        }).join("")}
      </div>
      ${practiceProgress[id]?.checked ? `
        <div class="practice-feedback ${practiceProgress[id].correct ? "is-correct" : "is-incorrect"}" role="status">
          <strong>${practiceProgress[id].correct ? copy[state.lang].correct : copy[state.lang].incorrect}</strong>
          <p>${question.question.explanation[state.lang]}</p>
        </div>` : ""}
      <div class="practice-actions">
        ${practiceProgress[id]?.checked
          ? `<button type="button" class="practice-check" data-practice-reset>${copy[state.lang].tryAgain}</button>`
          : `<button type="button" class="practice-check" data-practice-check ${practiceProgress[id]?.selected === undefined ? "disabled" : ""}>${copy[state.lang].checkAnswer}</button>`}
      </div>
    </section>
    <div class="detail-actions">
      <button class="primary" type="button" data-detail-understood="${id}">
        ${done ? copy[state.lang].markedUnderstood : copy[state.lang].markUnderstood}
      </button>
      <button type="button" data-next="${id}">${state.lang === "vi" ? "Nguyên tắc tiếp theo" : "Next principle"} →</button>
    </div>`;

  $("#detailPanel").classList.add("open");
  $("#detailPanel").setAttribute("aria-hidden", "false");

  $("[data-detail-understood]").addEventListener("click", (event) => {
    toggleUnderstood(event.currentTarget.dataset.detailUnderstood);
    openPrinciple(id);
  });
  $("[data-next]").addEventListener("click", () => {
    openNext(id);
  });

  $$("[data-option]").forEach((button) => {
    button.addEventListener("click", () => {
      practiceProgress[id] = { selected: Number(button.dataset.option) };
      savePracticeProgress();
      openPrinciple(id);
    });
  });

  const checkButton = $("[data-practice-check]");
  if (checkButton) {
    checkButton.addEventListener("click", () => {
      const selected = practiceProgress[id]?.selected;
      if (selected === undefined) return;
      practiceProgress[id] = {
        selected,
        checked: true,
        correct: selected === question.question.answer,
      };
      savePracticeProgress();
      openPrinciple(id);
    });
  }

  const retryButton = $("[data-practice-reset]");
  if (retryButton) {
    retryButton.addEventListener("click", () => {
      delete practiceProgress[id];
      savePracticeProgress();
      openPrinciple(id);
    });
  }
}

function savePracticeProgress() {
  localStorage.setItem("ccarp-practice", JSON.stringify(practiceProgress));
}

function closePanel() {
  state.detailId = null;
  $("#detailPanel").classList.remove("open");
  $("#detailPanel").setAttribute("aria-hidden", "true");
}

function openNext(id) {
  const index = catalog.principles.findIndex((item) => item.id === id);
  const next = catalog.principles[(index + 1) % catalog.principles.length];
  openPrinciple(next.id);
}

function toggleUnderstood(id) {
  if (understood.has(id)) {
    understood.delete(id);
  } else {
    understood.add(id);
  }
  localStorage.setItem("ccarp-understood", JSON.stringify([...understood]));
  updateProgress();
  renderDomainList();
  if (state.mode === "principles") renderPrinciples();
  showToast(state.lang === "vi" ? "Đã lưu tiến độ trên thiết bị này" : "Progress saved on this device");
}

function updateProgress() {
  const percent = Math.round((understood.size / catalog.principles.length) * 100);
  $("#progressPercent").textContent = `${percent}%`;
  $("#progressBar").style.width = `${percent}%`;
  $("#progressLabel").textContent =
    `${understood.size} / ${catalog.principles.length} ${copy[state.lang].understood}`;
}

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => toast.classList.remove("show"), 1800);
}

window.addEventListener("resize", () => {
  if (state.mode === "map") {
    requestAnimationFrame(() => {
      renderMap();
      drawMapLinks();
    });
  }
  if (state.mode === "principles" && state.studyMode === "logic") {
    requestAnimationFrame(drawDomainLogicLinks);
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePanel();
});

init().catch((error) => {
  console.error(error);
  document.body.innerHTML = `<main style="padding:40px"><h1>Could not load the study map</h1><p>${error.message}</p></main>`;
});
