import { createPublicKey, type JsonWebKeyInput } from "crypto";
import jwt from "jsonwebtoken";

// Hatırlatıcı taramasını GitHub Actions tetikler. Ortak bir şifre saklamak
// yerine GitHub'ın her çalışmaya verdiği kısa ömürlü, imzalı kimlik
// doğrulanır; yalnızca main dalındaki bu workflow kabul edilir.
const GITHUB_ISSUER = "https://token.actions.githubusercontent.com";
export const REMINDER_WORKFLOW_AUDIENCE = "taskflow-reminders";
export const REMINDER_WORKFLOW_REF =
  "ako35/taskflow/.github/workflows/reminders.yml@refs/heads/main";

type SigningKey = JsonWebKeyInput["key"] & { kid?: string };

async function fetchGithubSigningKeys(): Promise<SigningKey[]> {
  const response = await fetch(`${GITHUB_ISSUER}/.well-known/jwks`, {
    signal: AbortSignal.timeout(5000),
  });
  if (!response.ok) {
    throw new Error(`GitHub anahtarları alınamadı (${response.status})`);
  }
  const body = (await response.json()) as { keys: SigningKey[] };
  return body.keys;
}

export async function isReminderWorkflowToken(
  token: string,
  loadSigningKeys: () => Promise<SigningKey[]> = fetchGithubSigningKeys,
) {
  const decoded = jwt.decode(token, { complete: true });
  // İmza anahtarını indirmeden önce ilgisiz istekleri ele.
  if (
    !decoded ||
    typeof decoded.payload === "string" ||
    decoded.payload.iss !== GITHUB_ISSUER
  ) {
    return false;
  }

  try {
    const keys = await loadSigningKeys();
    const key = keys.find((item) => item.kid === decoded.header.kid);
    if (!key) {
      return false;
    }

    const claims = jwt.verify(token, createPublicKey({ key, format: "jwk" }), {
      algorithms: ["RS256"],
      issuer: GITHUB_ISSUER,
      audience: REMINDER_WORKFLOW_AUDIENCE,
    });
    return (
      typeof claims !== "string" && claims.workflow_ref === REMINDER_WORKFLOW_REF
    );
  } catch (error) {
    console.error("GitHub Actions kimliği doğrulanamadı", error);
    return false;
  }
}
