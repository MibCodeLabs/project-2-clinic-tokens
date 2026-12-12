// The 8 given tests. Do not change them. Add your own at the bottom.
function p(n) { return { name: "Patient " + n, phone: "0300-" + n }; }
function clinic(n) { const c = createClinic({ limit: 3 }); for (let i = 1; i <= n; i++) accepted(c.book(p(i)), "Booking " + i); return c; }
function statusOf(c, token) { const t = c.getTokens().find(x => x.token === token); return t ? t.status : "missing"; }

test("T1 (R1) The first patient gets token 1", () => {
  const r = clinic(0).book(p(1)); accepted(r); equal(r.token, 1, "Token");
});
test("T2 (R1) The second patient gets token 2", () => {
  const r = clinic(1).book(p(2)); accepted(r); equal(r.token, 2, "Token");
});
test("T3 (R2) The same phone cannot have two waiting tokens", () => {
  const c = clinic(1); refused(c.book(p(1))); equal(c.getTokens().length, 1, "Number of tokens");
});
test("T4 (R3) With a limit of 3, the fourth booking is refused", () => {
  const c = clinic(3); refused(c.book(p(4))); equal(c.getTokens().length, 3, "Number of tokens");
});
test("T5 (R4) Token 2 can be cancelled", () => {
  const c = clinic(3); accepted(c.cancel(2)); equal(statusOf(c, 2), "cancelled", "Status");
});
test("T6 (R3, R4) After token 2 is cancelled, the next booking gets token 4, not 2", () => {
  const c = clinic(3); refused(c.book(p(4)), "Booking when full"); c.cancel(2); const r = c.book(p(4)); accepted(r); equal(r.token, 4, "Token");
});
test("T7 (R5) Call next picks the lowest waiting token", () => {
  const c = clinic(3); c.cancel(1); const r = c.callNext(); accepted(r); equal(r.token, 2, "Token"); equal(statusOf(c, 2), "called", "Status");
});
test("T8 (R6) Nobody waiting gives a clear message", () => {
  refused(clinic(0).callNext());
});

// MY TESTS (write these after the client change)
test("T9 (R8) Calling a specific waiting token early marks it called and leaves other waiting tokens unchanged", () => {
  const c = clinic(3);
  const r = c.callToken(2);
  accepted(r, "Call token 2 early");
  equal(r.token, 2, "Token");
  equal(statusOf(c, 2), "called", "Token 2 status");
  equal(statusOf(c, 1), "waiting", "Token 1 status");
  equal(statusOf(c, 3), "waiting", "Token 3 status");
  const next = c.callNext();
  accepted(next, "Call next after early call");
  equal(next.token, 1, "Next token should still be lowest waiting");
});

test("T10 (R8) Calling early is refused for a non-waiting token and nothing changes", () => {
  const c = clinic(3);
  accepted(c.cancel(2), "Cancel token 2");
  const before = JSON.stringify(c.getTokens());
  const r = c.callToken(2);
  refused(r, "Call cancelled token early");
  equal(statusOf(c, 2), "cancelled", "Token 2 status");
  equal(JSON.stringify(c.getTokens()), before, "Tokens after refused early call");
});

test("T11 Phone with letters is refused and does not create a token", () => {
  const c = clinic(0);
  const r = c.book({ name: "Bad Phone", phone: "0300abc12" });
  refused(r, "Alphanumeric phone");
  equal(c.getTokens().length, 0, "Number of tokens");
});

test("T12 Valid phone formats are accepted (digits/spaces/+/-/parentheses)", () => {
  const c = createClinic({ limit: 5 });
  const r1 = c.book({ name: "A", phone: "0300-1112222" });
  accepted(r1, "Dashed phone");
  const r2 = c.book({ name: "B", phone: "+92 300 1112223" });
  accepted(r2, "International spaced phone");
  const r3 = c.book({ name: "C", phone: "(021) 5551234" });
  accepted(r3, "Parentheses phone");
  equal(c.getTokens().length, 3, "Number of tokens");
});
