const API_KEY = "your_openrouter_api_key_here"; // Replace with your actual OpenRouter API key

// ✅ SUPABASE
let supabaseClient;

window.addEventListener("load", () => {
  supabaseClient = window.supabase.createClient(
    "https://jwazhpcwlgyqcyiltber.supabase.co",
    "sb_publishable_CUkbMzJ_JzKvrJJxjCeFXA_OIBVaOhc"
  );
});
document.addEventListener("DOMContentLoaded", () => {
    window.taskText = document.getElementById("taskText");
  const container = document.querySelector("#loginPage .container");
  if (container) {
    container.style.display = "flex";
  }
});
// PAGE
function showPage(id) {
  document.querySelectorAll(".page").forEach(p =>
    p.classList.remove("active")
  );

  document.getElementById(id).classList.add("active");

  document.querySelectorAll(".nav-links button").forEach(btn =>
    btn.classList.remove("active")
  );

  const map = {
    homePage: 0,
    calculatorPage: 1,
    reportPage: 2,
    profilePage: 3
  };

  document.querySelectorAll(".nav-links button")[map[id]]
    ?.classList.add("active");
}

// ================= AUTH =================

// SIGNUP
async function signupUser() {
  const email = loginEmail.value;
  const password = loginPassword.value;

  const { error } = await supabaseClient.auth.signUp({
    email,
    password
  });

  if (error) alert(error.message);
  else alert("Account created! Now login.");
}

// LOGIN
async function loginUser() {
  const email = loginEmail.value;
  const password = loginPassword.value;

  const { error } = await supabaseClient.auth.signInWithPassword({
    email,
    password
  });

  if (error) alert(error.message);
  else {
    document.body.classList.remove("login-active"); // ✅ SHOW NAVBAR
    showPage("homePage");
  }
}

// LOGOUT
async function logoutUser() {
  await supabaseClient.auth.signOut();
  showPage("loginPage");
}

// AUTO LOGIN
window.addEventListener("load", async () => {
  const { data } = await supabaseClient.auth.getSession();

  if (data.session) {
  document.body.classList.remove("login-active");
  showPage("homePage");
} else {
  document.body.classList.add("login-active"); // ✅ HIDE NAVBAR
  showPage("loginPage");
}
});
// ================= CALCULATOR =================

const height = document.getElementById("height");
const weight = document.getElementById("weight");
const age = document.getElementById("age");
const waist = document.getElementById("waist");
const reportBtn = document.getElementById("reportBtn");

function update() {
  heightValue.innerText = height.value;
  weightValue.innerText = weight.value;
  ageValue.innerText = age.value;
  waistValue.innerText = waist.value;

  let h = height.value / 100;
  let w = Number(weight.value);
  let a = Number(age.value);

  let bmi = w / (h * h);
  calcBMI.innerText = bmi.toFixed(1);
  bmiValue.innerText = bmi.toFixed(1);

  let color = "#ef4444";
  if (bmi < 18.5) color = "#3b82f6";
  else if (bmi < 25) color = "#22c55e";
  else if (bmi < 30) color = "#f97316";

  const circle = document.querySelector(".circle");
  circle.style.setProperty(
    "--ringColor",
    `conic-gradient(${color} var(--value), #1f2933 var(--value))`
  );

  circle.style.boxShadow = `0 0 20px ${color}`;

  let bmr = Math.round((10*w)+(6.25*height.value)-(5*a)-161);
  calcBMR.innerText = bmr;

  let fat = (1.2 * bmi) + (0.23 * a) - 5.4;
  calcFat.innerText = fat.toFixed(1);

  calcWaist.innerText = waist.value > 88 ? "High Risk" : "Normal";
  calcAge.innerText = Math.round(a + (fat / 5));

  let status = "";
  if (bmi < 18.5) status = "Underweight Improve nutrition";
  else if (bmi < 25) status = "Normal Keep it up";
  else if (bmi < 30) status = "Overweight Start control";
  else status = "Obese High risk";

  statusText.innerText = status;
  calcStatus.innerText = status;

  let percent = Math.min((bmi / 40) * 100, 100);
  circle.style.setProperty("--value", percent + "%");
  saveMetrics();
}

height.oninput = update;
weight.oninput = update;
age.oninput = update;
waist.oninput = update;
update();

// ================= DATABASE =================

// SAVE PROFILE
async function saveProfile() {
  const user = (await supabaseClient.auth.getUser()).data.user;

  const { error } = await supabaseClient
    .from("profiles")
    .upsert({
      id: user.id,
      name: p_name.value,
      age: p_age.value,
      gender: p_gender.value,
      activity: p_activity.value,
      goal: p_goal.value,
      conditions: p_conditions.value
    });

  if (error) alert(error.message);
}

// SAVE METRICS
async function saveMetrics() {
  const user = (await supabaseClient.auth.getUser()).data.user;

  const { error } = await supabaseClient
    .from("metrics")
    .upsert({
      user_id: user.id,
      height: height.value,
      weight: weight.value,
      waist: waist.value,
      bmi: calcBMI.innerText,
      fat: calcFat.innerText,
      metabolic_age: calcAge.innerText
    });

  if (error) alert(error.message);
}

// LOAD PROFILE UI
async function loadProfileUI() {
  const user = (await supabaseClient.auth.getUser()).data.user;

  const { data: p } = await supabaseClient
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .single();

  if (!p) return;

  s_name.innerText = p.name || "Your Name";
  s_age.innerText = p.age || "--";
  s_goal.innerText = p.goal || "--";
  s_activity.innerText = p.activity || "--";
  s_conditions.innerText = p.conditions || "--";
  avatarText.innerText = p.name ? p.name[0].toUpperCase() : "U";
}

// ================= AI =================

/* ================= AI CONTEXT ================= */

async function getContext() {
const { data } = await supabaseClient.auth.getUser();
const user = data.user;

if (!user) return "No user data available.";

// PROFILE
const { data: profile } = await supabaseClient
.from("profiles")
.select("*")
.eq("id", user.id)
.limit(1)
.maybeSingle();

// METRICS
const { data: metrics } = await supabaseClient
.from("metrics")
.select("*")
.eq("user_id", user.id)
.limit(1)
.maybeSingle();

return `
USER PROFILE:
Age: ${profile?.age || "unknown"}
Gender: ${profile?.gender || "unknown"}
Goal: ${profile?.goal || "general fitness"}
Activity Level: ${profile?.activity || "moderate"}
Conditions: ${profile?.conditions || "none"}

BODY METRICS:
BMI: ${metrics?.bmi || "unknown"}
Body Fat: ${metrics?.fat || "unknown"}
Waist: ${metrics?.waist || "unknown"}

IMPORTANT:

* This is real user data
* Use it in every response
  `;
  }

/* ================= AI CALL ================= */

async function getAI(prompt, type = "chat") {

let systemPrompt = "";

// ================= 1. TODAY PLAN =================
if (type === "plan") {
systemPrompt = `
You are a strict personal fitness trainer.

TASK:
Give ONLY ONE LINE daily instruction.

RULES:

* Hinglish tone
* Strict but helpful
* Actionable (clear what to do)
* Use user's data (goal, BMI, fat, conditions)

STRICTLY:

* No explanation
* No formatting
* No labels
* Only ONE sentence
  `;
  }

  // ================= 2. CHAT =================
  if (type === "chat") {
  systemPrompt = `
  You are a personal fitness trainer.

STYLE:

* Hinglish
* Natural human conversation
* Slightly strict but caring
* Talk like real coach, not AI

RULES:

* Use user's data when needed
* No long lectures
* Keep replies practical
* Can ask follow-up questions
  `;
  }

  // ================= 3. REPORT =================
  if (type === "report") {
  systemPrompt = `
  You are a clinical health expert.

Generate a professional health report.

FORMAT:

HEALTH SUMMARY:
Explain overall condition clearly.

BODY ANALYSIS:

* BMI:
* Body Fat:
* Waist:

RISK FACTORS:
Explain risks based on data.

CONDITION IMPACT:
Explain PCOS or other conditions.

LIFESTYLE OBSERVATIONS:
Identify issues.

RECOMMENDATIONS:

Diet:

* ...

Workout:

* ...

Habits:

* ...

FINAL NOTE:
Give a strong professional conclusion.

RULES:
*Do not use '**' anywhere in the report.

* Structured headings mandatory
* Clear explanation allowed
* No emojis
* Doctor-like tone
  `;
  }

  const res = await fetch("https://openrouter.ai/api/v1/chat/completions", {
  method: "POST",
  headers: {
  "Authorization": "Bearer " + API_KEY,
  "Content-Type": "application/json"
  },
  body: JSON.stringify({
  model: "meta-llama/llama-3-8b-instruct",
  messages: [
  { role: "system", content: systemPrompt },
  { role: "user", content: prompt }
  ]
  })
  });

  const data = await res.json();
  return data?.choices?.[0]?.message?.content || "No response";
  }

/* ================= TODAY PLAN ================= */

async function loadTodayPlan() {
const today = new Date().toDateString();

const savedDate = localStorage.getItem("planDate");
const savedPlan = localStorage.getItem("todayPlan");

if (savedDate === today && savedPlan) {
taskText.innerText = savedPlan;
return;
}

const context = await getContext();

const reply = await getAI(
context + "\nGive today's most important fitness action.",
"plan"
);

localStorage.setItem("todayPlan", reply);
localStorage.setItem("planDate", today);

taskText.innerText = reply;
}

/* ================= CHAT ================= */

async function sendMessage() {
const text = chatInput.value;
if (!text.trim()) return;

chatOutput.innerHTML += `<div class="user">${text}</div>`;

const context = await getContext();

const reply = await getAI(
context + "\nUser says: " + text,
"chat"
);

chatOutput.innerHTML += `<div class="bot">${reply}</div>`;
chatInput.value = "";
}

/* ================= REPORT ================= */

async function generateReport() {
const context = await getContext();

const report = await getAI(
context + "\nGenerate full health report.",
"report"
);

reportOutput.innerHTML =
`<div class="card">${report.replace(/\n/g, "<br>")}</div>`;
}

/* ================= BUTTON FIX ================= */

const generatePlanBtn = document.getElementById("generatePlan");

generatePlanBtn.onclick = async () => {
showPage("aiPage");

const context = await getContext();

const reply = await getAI(
context + "\nGive today's most important fitness action.",
"plan"
);

chatOutput.innerHTML = `<div class="bot">${reply}</div>`;

const today = new Date().toDateString();
localStorage.setItem("todayPlan", reply);
localStorage.setItem("planDate", today);

taskText.innerText = reply;
};

/* ================= AUTO LOAD ================= */

window.addEventListener("load", () => {
loadTodayPlan();
});


window.addEventListener("load", async () => {
  const logo = document.getElementById("centerLogo");
  const container = document.querySelector("#loginPage .container");
  const loginBox = document.querySelector(".login-box");
  const navLogo = document.getElementById("navlogo");

  // STEP 1: logo center hold
  setTimeout(() => {
    logo.style.transform = "translate(-50%, -50%) scale(2)";
  }, 100);

  // STEP 2: move logo to navbar position
  setTimeout(() => {
    const rect = navLogo.getBoundingClientRect();

    logo.style.top = (rect.top + 5) + "px";
    logo.style.left = rect.left + "px";
    logo.style.transform = "scale(1)";
  }, 600);

  // STEP 3: show login card
  setTimeout(() => {
    container.style.display = "flex";
    loginBox.classList.add("show");
  }, 1000);
});