function createClinic(options) {
  var opts = options || {};
  var limit = typeof opts.limit === "number" ? opts.limit : 20;
  var initialTokens = Array.isArray(opts.tokens) ? opts.tokens : [];

  var tokens = initialTokens.map(function (t) {
    return {
      token: t.token,
      name: t.name,
      phone: t.phone,
      status: t.status
    };
  });

  var nextToken = 1;
  for (var i = 0; i < tokens.length; i++) {
    var n = Number(tokens[i].token);
    if (n >= nextToken) {
      nextToken = n + 1;
    }
  }

  var savedNextToken = opts.nextToken;
  if (
    typeof savedNextToken === "number" &&
    isFinite(savedNextToken) &&
    Math.floor(savedNextToken) === savedNextToken &&
    savedNextToken > nextToken
  ) {
    nextToken = savedNextToken;
  }

  function getTokens() {
    return tokens.map(function (t) {
      return { token: t.token, name: t.name, phone: t.phone, status: t.status };
    });
  }

  function getNextToken() {
    return nextToken;
  }

  function nonCancelledCount() {
    var count = 0;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status !== "cancelled") count++;
    }
    return count;
  }

  function book(input) {
    var data = input || {};
    var name = String(data.name == null ? "" : data.name).trim();
    var phone = String(data.phone == null ? "" : data.phone);
    var phoneTrimmed = phone.trim();
    var phoneFormat = /^[0-9+\-\s()]*\d[0-9+\-\s()]*$/;

    if (!name) {
      return { ok: false, error: "Name is required." };
    }
    if (!phoneTrimmed) {
      return { ok: false, error: "Phone is required." };
    }
    if (!phoneFormat.test(phoneTrimmed)) {
      return { ok: false, error: "Phone must contain only digits, spaces, +, -, or parentheses." };
    }

    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].status === "waiting" && tokens[i].phone === phone) {
        return { ok: false, error: "This phone already has a waiting token." };
      }
    }

    if (nonCancelledCount() >= limit) {
      return { ok: false, error: "Daily limit reached (" + limit + ")." };
    }

    var token = nextToken;
    nextToken += 1;
    tokens.push({
      token: token,
      name: name,
      phone: phone,
      status: "waiting"
    });

    return { ok: true, token: token };
  }

  function cancel(tokenNumber) {
    var target = null;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].token === tokenNumber) {
        target = tokens[i];
        break;
      }
    }

    if (!target) {
      return { ok: false, error: "Token not found." };
    }
    if (target.status !== "waiting") {
      return { ok: false, error: "Only waiting tokens can be cancelled." };
    }

    target.status = "cancelled";
    return { ok: true };
  }

  function callNext() {
    var next = null;
    for (var i = 0; i < tokens.length; i++) {
      var t = tokens[i];
      if (t.status === "waiting") {
        if (next === null || t.token < next.token) {
          next = t;
        }
      }
    }

    if (!next) {
      return { ok: false, error: "No patients waiting." };
    }

    next.status = "called";
    return { ok: true, token: next.token };
  }

  function callToken(tokenNumber) {
    var target = null;
    for (var i = 0; i < tokens.length; i++) {
      if (tokens[i].token === tokenNumber) {
        target = tokens[i];
        break;
      }
    }

    if (!target) {
      return { ok: false, error: "Token not found." };
    }
    if (target.status !== "waiting") {
      return { ok: false, error: "Only waiting tokens can be called early." };
    }

    target.status = "called";
    return { ok: true, token: target.token };
  }

  return {
    book: book,
    cancel: cancel,
    callNext: callNext,
    callToken: callToken,
    getTokens: getTokens,
    getNextToken: getNextToken
  };
}
