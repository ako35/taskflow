import assert from "node:assert/strict";
import { generateKeyPairSync } from "node:crypto";
import { test } from "node:test";
import jwt from "jsonwebtoken";
import {
  isReminderWorkflowToken,
  REMINDER_WORKFLOW_AUDIENCE,
  REMINDER_WORKFLOW_REF,
} from "./githubOidc";

const github = generateKeyPairSync("rsa", { modulusLength: 2048 });
const attacker = generateKeyPairSync("rsa", { modulusLength: 2048 });
const loadKeys = async () => [
  { ...github.publicKey.export({ format: "jwk" }), kid: "test" },
];

function sign(claims: object = {}, privateKey = github.privateKey) {
  return jwt.sign(
    {
      iss: "https://token.actions.githubusercontent.com",
      aud: REMINDER_WORKFLOW_AUDIENCE,
      workflow_ref: REMINDER_WORKFLOW_REF,
      exp: Math.floor(Date.now() / 1000) + 300,
      ...claims,
    },
    privateKey,
    { algorithm: "RS256", keyid: "test" },
  );
}

test("main dalındaki hatırlatıcı workflow'u kabul edilir", async () => {
  assert.equal(await isReminderWorkflowToken(sign(), loadKeys), true);
});

test("başka depo, dal, hedef, imza veya süresi geçmiş kimlik reddedilir", async (t) => {
  t.mock.method(console, "error", () => {});
  const rejected = [
    sign({ workflow_ref: REMINDER_WORKFLOW_REF.replace("ako35", "baskasi") }),
    sign({ workflow_ref: REMINDER_WORKFLOW_REF.replace("main", "deneme") }),
    sign({ aud: "baska-uygulama" }),
    sign({ exp: Math.floor(Date.now() / 1000) - 60 }),
    sign({}, attacker.privateKey),
    "",
    "rastgele-metin",
  ];
  for (const token of rejected) {
    assert.equal(await isReminderWorkflowToken(token, loadKeys), false);
  }
});
