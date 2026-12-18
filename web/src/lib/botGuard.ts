export interface BotCheckInput {
  honeypotValue: string;
  turnstilePassed: boolean;
  dwellMs: number;
  pointerMoves: number;
  simulateBotAttack?: boolean;
}

export interface BotCheckResult {
  allowed: boolean;
  riskScore: number; // 0 (human) -> 1 (bot)
  reason: string;
  signals: {
    honeypotTriggered: boolean;
    turnstilePassed: boolean;
    dwellMs: number;
    pointerMoves: number;
    recentSubmissions1m: number;
  };
}

const recentTimestamps: number[] = [];

export function evaluateBotGuard(input: BotCheckInput): BotCheckResult {
  const now = Date.now();
  // Prune older than 60s
  while (recentTimestamps.length > 0 && now - recentTimestamps[0] > 60_000) {
    recentTimestamps.shift();
  }

  const dwellMs = input.simulateBotAttack ? 45 : input.dwellMs;
  const pointerMoves = input.simulateBotAttack ? 0 : input.pointerMoves;
  const honeypotTriggered =
    input.simulateBotAttack || input.honeypotValue.trim().length > 0;
  const turnstilePassed = input.simulateBotAttack ? false : input.turnstilePassed;
  const recentCount = input.simulateBotAttack ? 8 : recentTimestamps.length;

  let risk = 0.05;
  const flags: string[] = [];

  if (honeypotTriggered) {
    risk += 0.55;
    flags.push("Hidden honeypot field filled");
  }
  if (!turnstilePassed) {
    risk += 0.35;
    flags.push("Turnstile human challenge incomplete");
  }
  if (dwellMs < 600) {
    risk += 0.25;
    flags.push(`Instant form submit (${dwellMs}ms < 600ms)`);
  }
  if (pointerMoves < 2) {
    risk += 0.15;
    flags.push("Zero natural pointer/touch entropy");
  }
  if (recentCount >= 5) {
    risk += 0.3;
    flags.push(`Burst rate limit exceeded (${recentCount} submits/min)`);
  }

  const riskScore = Math.min(1, Number(risk.toFixed(2)));
  const allowed = !honeypotTriggered && turnstilePassed && riskScore < 0.5;

  if (allowed) {
    recentTimestamps.push(now);
  }

  return {
    allowed,
    riskScore,
    reason: allowed
      ? "Verified human session (Turnstile + natural interaction entropy)"
      : `Blocked by Bot Guard: ${flags.join(" • ")}`,
    signals: {
      honeypotTriggered,
      turnstilePassed,
      dwellMs,
      pointerMoves,
      recentSubmissions1m: recentCount,
    },
  };
}
