export function createTerminal() {
  return {
    id: "terminal",
    title: "Terminal",
    icon: ">_",
    width: 650,
    height: 430,
    mount(container) {
      let history = [];
      let historyIndex = 0;
      container.innerHTML = `
        <div class="terminal">
          <div class="terminal-output">Nexus Terminal 1.0\nType "help" for available commands.</div>
          <div class="terminal-line"><span class="terminal-prompt">nexus@desktop:~$</span><input class="terminal-input" aria-label="Terminal command" autocomplete="off" /></div>
        </div>
      `;
      const input = container.querySelector(".terminal-input");
      const output = container.querySelector(".terminal-output");
      input.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
          const command = input.value.trim();
          if (command) history.push(command);
          historyIndex = history.length;
          if (command === "clear") {
            output.textContent = "";
            input.value = "";
            return;
          }
          const result = execute(command);
          output.textContent += `\n\nnexus@desktop:~$ ${command}\n${result}`;
          input.value = "";
          container.querySelector(".terminal").scrollTop = container.querySelector(".terminal").scrollHeight;
        }
        if (event.key === "ArrowUp") {
          historyIndex = Math.max(0, historyIndex - 1);
          input.value = history[historyIndex] || "";
        }
        if (event.key === "ArrowDown") {
          historyIndex = Math.min(history.length, historyIndex + 1);
          input.value = history[historyIndex] || "";
        }
      });
      container.querySelector(".terminal").addEventListener("click", () => input.focus());
      input.focus();
    }
  };
}

function execute(command) {
  if (!command) return "";
  const [name, ...args] = command.split(/\s+/);
  switch (name) {
    case "help":
      return "Available commands:\n  help        Show this message\n  about       About Nexus OS\n  date        Show current date and time\n  echo TEXT   Print text\n  clear       Clear terminal\n  whoami      Show current user";
    case "about": return "Nexus OS — browser-based application ecosystem";
    case "date": return new Date().toString();
    case "echo": return args.join(" ");
    case "whoami": return "nexus";
    case "clear": return "";
    case "pwd": return "/home/nexus";
    case "ls": return "Documents  Downloads  Pictures  README.txt";
    default: return `${name}: command not found`;
  }
}
