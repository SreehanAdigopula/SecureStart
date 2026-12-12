"use strict";

const facts = [
  {
    id: "size",
    label: "Packet sizes",
    answer: "visible",
    explanation: "An observer can measure the number of bytes in each packet.",
  },
  {
    id: "timing",
    label: "Packet timing",
    answer: "visible",
    explanation: "An observer can record when packets pass and measure the gaps.",
  },
  {
    id: "name",
    label: "Name entered",
    answer: "protected",
    explanation: "TLS encrypts the submitted name as part of the form body.",
  },
  {
    id: "email",
    label: "Email entered",
    answer: "protected",
    explanation: "TLS also encrypts the submitted email address in the form body.",
  },
];

const categories = {
  visible: "Visible",
  protected: "Protected by HTTPS",
};

const rounds = ["guess", "reveal", "explain"];
const progressSteps = document.querySelectorAll(".lab-steps li");
const predictionForm = document.querySelector("#predictions");
const transferForm = document.querySelector("#transfer");
const predictionResults = document.querySelector("#prediction-results");
const takeaway = document.querySelector("#takeaway");
const transferFeedback = document.querySelector("#transfer-feedback");

document.querySelector("#prediction-fields").innerHTML = facts.map(({ id, label }) => `
  <fieldset class="lab-prediction">
    <legend>${label}</legend>
    <div class="lab-options">
      <label><input type="radio" name="${id}" value="visible" required /> ${categories.visible}</label>
      <label><input type="radio" name="${id}" value="protected" /> ${categories.protected}</label>
    </div>
  </fieldset>
`).join("");

function showRound(round) {
  rounds.forEach((name, index) => {
    document.getElementById(name).hidden = name !== round;
    if (name === round) {
      progressSteps[index].setAttribute("aria-current", "step");
    } else {
      progressSteps[index].removeAttribute("aria-current");
    }
  });
  document.getElementById(`${round}-title`).focus();
}

predictionForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const answers = new FormData(predictionForm);
  let score = 0;

  predictionResults.replaceChildren(...facts.map(({ id, label, answer, explanation }) => {
    const choice = answers.get(id);
    const correct = choice === answer;
    if (correct) score += 1;

    const item = document.createElement("li");
    const title = document.createElement("strong");
    const feedback = document.createElement("span");
    title.textContent = `${label} · ${categories[answer]}`;
    feedback.textContent = correct
      ? `Correct. ${explanation}`
      : `You chose “${categories[choice]}.” ${explanation}`;
    item.append(title, feedback);
    return item;
  }));

  document.querySelector("#prediction-score").textContent = `You got ${score} of ${facts.length} right.`;
  showRound("reveal");
});

document.querySelector("#continue-to-explain").addEventListener("click", () => {
  showRound("explain");
});

transferForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const correct = new FormData(transferForm).get("transfer") === "visible";
  transferFeedback.textContent = correct ? "Correct. Traffic details are still visible." : "Review what the upgrade changes";
  takeaway.hidden = false;
  transferFeedback.focus();
});

document.querySelector("#restart-lab").addEventListener("click", () => {
  predictionForm.reset();
  transferForm.reset();
  takeaway.hidden = true;
  showRound("guess");
});

document.querySelector("#lab").hidden = false;
