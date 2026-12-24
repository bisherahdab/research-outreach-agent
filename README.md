# Research and outreach agent

An AI agent that researches an organization, checks the fit, and drafts outreach. A person approves the approach and sends the message.

I'm Bisher Ahdab, a product executive. I designed this workflow for my own job search and run it in Claude. This repository is a public version with fictional data. I worked with Claude to write the code.

## How it works

```mermaid
flowchart LR
  A[Read request] --> B[Research] --> C[Compare with facts] --> D{Person approves approach}
  D -->|Approved| E[Draft] --> F[Check claims] --> G{Person edits and sends}
  D -->|Sent back| C
  F -->|Problem found| E
```

| Step | Who does it | Why |
|---|---|---|
| Research and comparison | Agent | A person sees the result before it is used |
| Approach | Person | A wrong premise should never become a polished draft |
| Draft and checks | Agent | Every claim is tested against the record |
| Sending | Person | A sent message can't be taken back |

## What is in here

- [`agent/instructions.md`](agent/instructions.md): the standing instructions Claude follows
- [`src/check.js`](src/check.js): blocks missing sources, outdated facts, unsupported numbers, and banned claims
- [`src/approval.js`](src/approval.js): ties approval to the exact approach a person read
- [`test/cases.json`](test/cases.json): fixed test cases for the checker
- [`examples/`](examples): a complete run with fictional data

Claude handles the research and writing. The code covers the checks and approval, which should give the same answer every time.

## Try it

You need Node.js 20 or later.

```bash
npm install
npm test
npm run build                      # stops, because nobody has approved the approach
npm run approve -- "Your name"
npm run build                      # creates output/draft.docx
```

To see the checker work, change 32 to 40 in `examples/draft.json` and run `npm run check`.

## What I learned

- **Agents fill gaps with confident guesses.** Mine now has to cite a recorded fact or ask.
- **Corrected facts come back.** Each correction now names the fact it replaces, and the checker rejects the old one.
- **Rules in a prompt get missed.** The rules that matter most belong in code, so I moved them there.

## Limits

- The tests cover the checker and the approval step. They don't score the quality of Claude's research or writing.
- The checker trusts the `opinion` label, so a person still has to read the draft.
- It confirms that numbers match a cited fact. It can't tell whether the wording around them is fair.
- I haven't measured outreach results, so I don't claim any.
