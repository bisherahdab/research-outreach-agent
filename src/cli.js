const fs = require("node:fs");
const path = require("node:path");
const { check } = require("./check");
const { approve, isApproved } = require("./approval");

const [command, ...args] = process.argv.slice(2);
// Set AGENT_DIR=private to use your own files, which Git ignores.
const dir = process.env.AGENT_DIR || "examples";
const read = (name) => JSON.parse(fs.readFileSync(path.join(dir, name), "utf8"));
const approvalFile = path.join(dir, "approval.json");
const stop = (message) => { console.error(message); process.exit(1); };

function runCheck() {
  const problems = check(read("draft.json"), read("facts.json"));
  for (const p of problems) console.error(`Paragraph ${p.paragraph}: ${p.message} [${p.rule}]`);
  if (problems.length) stop(`Stopped: ${problems.length} problem(s) found.`);
  console.log("Check passed: every sourced claim matches the record.");
}

async function build() {
  const approval = fs.existsSync(approvalFile) ? read("approval.json") : null;
  if (!isApproved(read("approach.json"), approval)) {
    stop('Stopped: a person must approve the current approach first. Run: npm run approve -- "Your name"');
  }
  runCheck();
  const { Document, Packer, Paragraph, HeadingLevel } = require("docx");
  const draft = read("draft.json");
  const doc = new Document({
    sections: [{
      children: [
        new Paragraph({ text: draft.title, heading: HeadingLevel.HEADING_1 }),
        ...draft.paragraphs.map((p) => new Paragraph({ text: p.text, spacing: { after: 200 } })),
      ],
    }],
  });
  fs.mkdirSync("output", { recursive: true });
  fs.writeFileSync("output/draft.docx", await Packer.toBuffer(doc));
  console.log("Created output/draft.docx. Review it, edit it, and send it yourself.");
}

if (command === "check") runCheck();
else if (command === "approve") {
  const name = args.join(" ").trim();
  if (!name) stop('Add your name: npm run approve -- "Your name"');
  console.log(JSON.stringify(read("approach.json"), null, 2));
  fs.writeFileSync(approvalFile, JSON.stringify(approve(read("approach.json"), name), null, 2));
  console.log(`Approved by ${name}.`);
} else if (command === "build") build().catch((e) => stop(e.message));
else stop("Use one of: check, approve, build");
