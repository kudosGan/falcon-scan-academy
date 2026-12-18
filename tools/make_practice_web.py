"""Practice files for the web application chapter (React, Node, C#/.NET and a build pipeline), used by make_practice.py.

Everything is made up and every credential is fake. The risky version is deliberately unsafe: it is only for scanning and
must never be run or deployed. The addresses end in .invalid, so they can never reach anything.
"""

NOTE = "Panda Test Web Shop: made-up practice code for scanning only. Never run or deploy it."

RISKY = {
    "shop/package.json": '''{
  "name": "panda-test-web-shop",
  "dependencies": { "express": "^4.19.0", "react": "^18.3.0", "panda-test-helper": "*" }
}
''',
    "shop/.env.local": "# " + NOTE + "\nNEXT_PUBLIC_ADMIN_SECRET=PandaTest-fake-public-secret-77\n",
    "shop/server/orders.js": "// " + NOTE + '''
const express = require("express");
const app = express();

app.get("/orders", (req, res) => {
  db.query("SELECT * FROM orders WHERE customer = '" + req.query.name + "'", send(res));
});

app.delete("/orders/:id", removeOrder);

app.get("/preview", async (req, res) => {
  const page = await fetch(req.query.url);
  res.send(await page.text());
});

app.post("/login", (req, res) => {
  if (req.body.password === "PandaTest-back-door") return signInAsAdmin(res);
  return signIn(req, res);
});
''',
    "shop/src/Review.jsx": "// " + NOTE + '''
export default function Review({ comment, apiKey }) {
  fetch(`https://reviews.panda-test.invalid/list?api_key=${apiKey}`);
  return <div dangerouslySetInnerHTML={{ __html: comment }} />;
}
''',
    "shop/Api/ReportsController.cs": "// " + NOTE + '''
public class ReportsController : Controller
{
    [HttpPost]
    public IActionResult Delete(string owner)
    {
        db.Reports.FromSqlRaw($"DELETE FROM Reports WHERE Owner = '{owner}'");
        return Ok();
    }
}
''',
    "shop/.github/workflows/build.yml": "# " + NOTE + '''
name: build
on: pull_request
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: panda-test-owner/publish-action@v1
      - run: echo "${{ github.event.pull_request.title }}"
''',
}

FIXED = {
    "shop/package.json": '''{
  "name": "panda-test-web-shop",
  "dependencies": { "express": "^4.19.0", "react": "^18.3.0", "panda-test-helper": "1.4.2" }
}
''',
    "shop/package-lock.json": '{ "name": "panda-test-web-shop", "lockfileVersion": 3, "packages": {} }\n',
    "shop/.env.local": "# " + NOTE + "\nADMIN_SECRET=${ADMIN_SECRET}\n",
    "shop/server/orders.js": "// " + NOTE + '''
const express = require("express");
const rateLimit = require("express-rate-limit");
const app = express();

app.get("/orders", requireAuth, (req, res) => {
  db.query("SELECT * FROM orders WHERE customer = $1", [req.query.name], send(res));
});

app.delete("/orders/:id", requireAuth, removeOrder);

const PREVIEWS = { terms: "https://pages.panda-test.invalid/terms" };
app.get("/preview", requireAuth, async (req, res) => {
  const page = await fetch(PREVIEWS[req.query.page]);
  res.send(await page.text());
});

app.post("/login", rateLimit({ windowMs: 60000, max: 5 }), signIn);
''',
    "shop/src/Review.jsx": "// " + NOTE + '''
export default function Review({ comment }) {
  fetch("/api/reviews");
  return <div>{comment}</div>;
}
''',
    # The sign-in rule for this controller is set for the whole application in a file that is not part of the practice,
    # so one finding stays for the learner to judge.
    "shop/Api/ReportsController.cs": "// " + NOTE + '''
// Every controller requires a signed-in manager. That rule is set for the whole application, not in this file.
public class ReportsController : Controller
{
    [HttpPost]
    public IActionResult Delete(string owner)
    {
        db.Database.ExecuteSqlInterpolated($"DELETE FROM Reports WHERE Owner = {owner}");
        return Ok();
    }
}
''',
    "shop/.github/workflows/build.yml": "# " + NOTE + '''
name: build
on: pull_request
permissions:
  contents: read
jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: panda-test-owner/publish-action@0123456789abcdef0123456789abcdef01234567
      - env:
          TITLE: ${{ github.event.pull_request.title }}
        run: echo "$TITLE"
''',
}


def build_web(fixed: bool) -> dict:
    return FIXED if fixed else RISKY
