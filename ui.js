(function () {
  var STORAGE_KEY = "clinicTokensState";
  var DEFAULT_LIMIT = 20;

  var clinic = null;

  function $(id) {
    return document.getElementById(id);
  }

  function showMessage(text, type) {
    var el = $("message");
    el.textContent = text || "";
    el.className = type ? type : "";
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (!parsed || !Array.isArray(parsed.tokens)) return null;
      return parsed;
    } catch (e) {
      return null;
    }
  }

  function saveState() {
    try {
      var state = {
        nextToken: computeNextToken(clinic.getTokens()),
        tokens: clinic.getTokens()
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // If storage fails, the app still works for the current session.
      showMessage("Could not save data to this browser.", "error");
    }
  }

  function computeNextToken(tokens) {
    var max = 0;
    for (var i = 0; i < tokens.length; i++) {
      var n = Number(tokens[i].token);
      if (n > max) max = n;
    }
    // If we have a stored nextToken larger than max+1, prefer it when loading is handled;
    // for saving, max+1 is sufficient because all issued tokens are present in tokens.
    return max + 1;
  }

  function renderTokens() {
    var tbody = $("tokens-body");
    var tokens = clinic.getTokens().slice().sort(function (a, b) {
      return Number(a.token) - Number(b.token);
    });

    tbody.innerHTML = "";

    if (tokens.length === 0) {
      var emptyRow = document.createElement("tr");
      var emptyCell = document.createElement("td");
      emptyCell.colSpan = 4;
      emptyCell.className = "muted";
      emptyCell.textContent = "No tokens yet.";
      emptyRow.appendChild(emptyCell);
      tbody.appendChild(emptyRow);
      return;
    }

    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      var tr = document.createElement("tr");

      var tdToken = document.createElement("td");
      tdToken.textContent = String(t.token);
      tr.appendChild(tdToken);

      var tdName = document.createElement("td");
      tdName.textContent = t.name;
      tr.appendChild(tdName);

      var tdPhone = document.createElement("td");
      tdPhone.textContent = t.phone;
      tr.appendChild(tdPhone);

      var tdStatus = document.createElement("td");
      tdStatus.textContent = t.status;
      tr.appendChild(tdStatus);

      tbody.appendChild(tr);
    }
  }

  function initClinic() {
    var saved = loadState();
    var tokens = saved && Array.isArray(saved.tokens) ? saved.tokens : [];
    clinic = createClinic({ limit: DEFAULT_LIMIT, tokens: tokens });
    // If saved nextToken is ahead of derived (shouldn't happen when all tokens stored),
    // we ensure continuity by padding with a dummy cancelled placeholder? No - avoid guessing.
    // The stored token list contains all records, so createClinic's max+1 is correct.
  }

  function handleBook(event) {
    event.preventDefault();
    var nameInput = $("name");
    var phoneInput = $("phone");
    var name = nameInput.value;
    var phone = phoneInput.value;

    var result = clinic.book({ name: name, phone: phone });
    if (!result.ok) {
      showMessage(result.error, "error");
      renderTokens();
      return;
    }

    saveState();
    showMessage("Token " + result.token + " booked for " + name.trim() + ".", "success");
    nameInput.value = "";
    phoneInput.value = "";
    nameInput.focus();
    renderTokens();
  }

  function handleCallNext() {
    var result = clinic.callNext();
    if (!result.ok) {
      showMessage(result.error, "error");
      renderTokens();
      return;
    }

    saveState();
    showMessage("Now calling token " + result.token + ".", "success");
    renderTokens();
  }

  function handleCancel() {
    var input = $("cancel-token");
    var raw = String(input.value || "").trim();
    if (!raw) {
      showMessage("Enter a token number to cancel.", "error");
      return;
    }

    var tokenNumber = Number(raw);
    if (!Number.isFinite(tokenNumber) || Math.floor(tokenNumber) !== tokenNumber) {
      showMessage("Token number must be a whole number.", "error");
      return;
    }

    var result = clinic.cancel(tokenNumber);
    if (!result.ok) {
      showMessage(result.error, "error");
      renderTokens();
      return;
    }

    saveState();
    showMessage("Token " + tokenNumber + " cancelled.", "success");
    input.value = "";
    input.focus();
    renderTokens();
  }

  function bindEvents() {
    $("book-form").addEventListener("submit", handleBook);
    $("call-next-btn").addEventListener("click", handleCallNext);
    $("cancel-btn").addEventListener("click", handleCancel);

    $("cancel-token").addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        handleCancel();
      }
    });
  }

  function init() {
    initClinic();
    bindEvents();
    renderTokens();
    showMessage("", "");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
