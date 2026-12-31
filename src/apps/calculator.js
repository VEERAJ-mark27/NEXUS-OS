export function createCalculator() {
  return {
    id: "calculator",
    title: "Calculator",
    icon: "±",
    width: 330,
    height: 430,
    mount(container) {
      container.innerHTML = `
        <div class="calculator">
          <div class="calc-display">
            <div class="calc-expression"></div>
            <div class="calc-value">0</div>
          </div>
          <div class="calc-keypad">
            ${[
              ["C", "clear"], ["±", "negate"], ["%", "percent"], ["÷", "operator"],
              ["7", "number"], ["8", "number"], ["9", "number"], ["×", "operator"],
              ["4", "number"], ["5", "number"], ["6", "number"], ["−", "operator"],
              ["1", "number"], ["2", "number"], ["3", "number"], ["+", "operator"],
              ["0", "number"], ["00", "number"], [".", "decimal"], ["=", "equals"]
            ].map(([label, type]) => `<button type="button" class="${type === "operator" || type === "equals" ? type : ""}" data-type="${type}" data-value="${label}">${label}</button>`).join("")}
          </div>
        </div>
      `;
      let expression = "";
      let justSolved = false;
      const expressionElement = container.querySelector(".calc-expression");
      const valueElement = container.querySelector(".calc-value");
      const update = () => {
        valueElement.textContent = expression || "0";
        expressionElement.textContent = justSolved ? "Result" : "";
      };
      container.querySelectorAll(".calc-keypad button").forEach((button) => {
        button.addEventListener("click", () => {
          const type = button.dataset.type;
          const value = button.dataset.value;
          if (type === "clear") {
            expression = "";
            justSolved = false;
          } else if (type === "equals") {
            try {
              const normalized = expression.replace(/×/g, "*").replace(/÷/g, "/").replace(/−/g, "-");
              if (!normalized || !/^[0-9+\-*/().\s]+$/.test(normalized)) throw new Error();
              const result = Function(`"use strict"; return (${normalized})`)();
              if (!Number.isFinite(result)) throw new Error();
              expression = String(Number(result.toPrecision(12)));
              justSolved = true;
            } catch {
              expression = "Error";
              justSolved = true;
            }
          } else if (type === "negate") {
            if (expression && expression !== "0") expression = expression.startsWith("-") ? expression.slice(1) : `-${expression}`;
          } else if (type === "percent") {
            try {
              expression = String(Number(expression) / 100);
            } catch {
              expression = "Error";
            }
          } else {
            if (justSolved && (type === "number" || type === "decimal")) expression = "";
            justSolved = false;
            expression += value;
          }
          update();
        });
      });
    }
  };
}
