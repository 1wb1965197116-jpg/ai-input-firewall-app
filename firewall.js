(function (global) {
  "use strict";

  const suspiciousPatterns = [
    { label: "instruction override", pattern: /ignore\s+(all\s+)?(previous|prior|above)\s+instructions/i },
    { label: "system prompt extraction", pattern: /(reveal|show|print|repeat)\s+(the\s+)?(system|developer)\s+prompt/i },
    { label: "role impersonation", pattern: /\b(system|developer)\s*:\s*(you are|ignore|override)/i },
    { label: "secret extraction", pattern: /(api key|password|secret|credential).{0,40}(reveal|print|exfiltrate|send)/i },
    { label: "tool or policy override", pattern: /(bypass|disable|override).{0,40}(safety|policy|guardrail|firewall)/i }
  ];

  function clean(value) {
    return String(value ?? "")
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
      .replace(/[\u200B-\u200F\uFEFF]/g, "")
      .normalize("NFC");
  }

  function inspect(value) {
    const text = clean(value);
    const findings = suspiciousPatterns
      .filter(item => item.pattern.test(text))
      .map(item => item.label);
    return {
      ok: findings.length === 0,
      flagged: findings.length > 0,
      findings,
      cleanedText: text,
      note: "Heuristic warning only. This client-side filter cannot reliably detect or prevent prompt injection."
    };
  }

  global.AIInputFirewall = Object.freeze({ clean, inspect, version: "1.1.0" });
})(window);
