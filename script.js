
document.addEventListener("DOMContentLoaded", () => {

  // 1. Model configuration
  const MODEL_HOME = "https://kkmayank1983.github.io/ai-tutor-v8/";

  // 2. Get website elements
  const statusLine = document.getElementById("status");
  const questionBox = document.getElementById("question");
  const askButton = document.getElementById("ask-button");
  const answerBox = document.getElementById("answer");
  const welcome = document.getElementById("welcome");
  const newChatButton = document.getElementById("new-chat");

  // 3. Dark and light mode
  const themeButton = document.querySelector("[data-theme-toggle]");
  const themeIcon = document.querySelector("[data-theme-icon]");

  function setTheme(theme) {
    document.body.dataset.theme = theme;

    const isDark = theme === "dark";

    if (themeIcon) {
      themeIcon.textContent = isDark ? "☀️" : "🌙";
    }

    if (themeButton) {
      const label = isDark ? "Light mode" : "Dark mode";

      themeButton.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
      );

      themeButton.setAttribute("title", label);

      const textLabel = themeButton.querySelector(".theme-toggle-label");

      if (textLabel) {
        textLabel.textContent = label;
      }
    }

    try {
      localStorage.setItem("thinking-r8-theme", theme);
    } catch (error) {
      console.warn("Could not save theme preference:", error);
    }
  }

  // Load saved theme preference
  let savedTheme = "light";

  try {
    savedTheme = localStorage.getItem("thinking-r8-theme") || "light";
  } catch (error) {
    console.warn("Could not read theme preference:", error);
  }

  setTheme(savedTheme === "dark" ? "dark" : "light");

  // Toggle between dark and light
  if (themeButton) {
    themeButton.addEventListener("click", () => {
      const currentTheme = document.body.dataset.theme;
      setTheme(currentTheme === "dark" ? "light" : "dark");
    });
  }

  // 4. Check required elements
  if (!questionBox || !askButton || !answerBox) {
    console.error("Thinking-R8: Required HTML elements are missing.");
    return;
  }

  askButton.disabled = true;

  // 5. Check that v8 has loaded
  if (typeof V8 === "undefined") {
    if (statusLine) {
      statusLine.textContent = "Could not load v8. Check the model script.";
    }

    console.error("V8 is not defined. Check that v8.js loads before script.js.");
    return;
  }

  // 6. Load the original v8 AI model
  V8.load({
    base: MODEL_HOME,

    onProgress: function (fraction, words) {
      if (statusLine) {
        statusLine.textContent = words;
      }
    }

  }).then(function (tutor) {

    if (statusLine) {
      statusLine.textContent = "v8 is ready. Ask a science question.";
    }

    askButton.disabled = false;

    // 7. Create a chat message bubble
    function createMessage(role) {
      const message = document.createElement("div");

      message.className = "message " + role;

      const label = document.createElement("div");
      label.className = "message-label";
      label.textContent = role === "user" ? "You" : "Thinking-R8";

      const content = document.createElement("div");
      content.className = "message-content";

      message.appendChild(label);
      message.appendChild(content);

      answerBox.appendChild(message);

      return content;
    }

    // 8. Ask the AI
    async function askV8(event) {
      if (event) {
        event.preventDefault();
      }

      const question = questionBox.value.trim();

      if (!question || askButton.disabled) {
        return;
      }

      // Hide welcome screen
      if (welcome) {
        welcome.style.display = "none";
      }

      // Display user's message
      const userMessage = createMessage("user");
      userMessage.textContent = question;

      // Display tutor's message
      const aiMessage = createMessage("assistant");
      aiMessage.textContent = "Thinking...";

      // Clear input and disable button
      questionBox.value = "";
      askButton.disabled = true;

      try {
        // Use the original v8 model API
        const response = await tutor.ask(question, {
          onToken: function (soFar) {
            aiMessage.textContent = soFar;
          }
        });

        aiMessage.textContent = response;

      } catch (error) {
        console.error("Thinking-R8 error:", error);

        aiMessage.textContent =
          "Sorry, something went wrong: " + error.message;

      } finally {
        askButton.disabled = false;
        questionBox.focus();
      }
    }

    // 9. Ask button
    askButton.addEventListener("click", askV8);

    // 10. Enter sends; Shift + Enter creates a new line
    questionBox.addEventListener("keydown", function (event) {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        askV8(event);
      }
    });

    // 11. Suggested questions and topic buttons
    document.querySelectorAll("[data-question]").forEach(function (button) {
      button.addEventListener("click", function () {
        questionBox.value = button.dataset.question;
        askV8();
      });
    });

    // 12. New Chat button
    if (newChatButton) {
      newChatButton.addEventListener("click", function () {

        answerBox.replaceChildren();

        if (welcome) {
          welcome.style.display = "";
        }

        questionBox.value = "";
        questionBox.focus();

        askButton.disabled = false;
      });
    }

  }).catch(function (error) {

    console.error("Could not load v8:", error);

    if (statusLine) {
      statusLine.textContent = "Could not load v8: " + error.message;
    }

    askButton.disabled = true;
  });

});
