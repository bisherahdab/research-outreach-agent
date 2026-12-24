// Approval is tied to the exact approach a person read.
// If the approach changes afterward, the approval no longer counts.

const { createHash } = require("node:crypto");

const fingerprint = (approach) =>
  createHash("sha256").update(JSON.stringify(approach)).digest("hex");

const approve = (approach, name) => ({
  approvedBy: name,
  approvedAt: new Date().toISOString(),
  fingerprint: fingerprint(approach),
});

const isApproved = (approach, approval) =>
  Boolean(approval?.approvedBy) && approval.fingerprint === fingerprint(approach);

module.exports = { approve, isApproved };
