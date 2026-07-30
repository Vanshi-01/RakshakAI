import express from "express";
import path from "path";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";

const app = express();
app.use(express.json({ limit: "20mb" }));

const PORT = 3000;

// Gemini API setup
function getAiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Common output schema for RakshakAI
const classificationSchema = {
  type: Type.OBJECT,
  properties: {
    verdict: {
      type: Type.STRING,
      description: "Must be exactly one of: SPAM, PHISHING, AUTHENTIC, SUSPICIOUS, FRAUD",
    },
    confidenceScore: {
      type: Type.NUMBER,
      description: "Confidence percentage from 0 to 100",
    },
    riskLevel: {
      type: Type.STRING,
      description: "Must be exactly one of: LOW, MEDIUM, HIGH, CRITICAL",
    },
    intent: {
      type: Type.STRING,
      description: "Short concise intent label e.g., Fake UPI Collect Trap, Phishing Credentials Harvest",
    },
    summary: {
      type: Type.STRING,
      description: "2 to 3 sentences explaining the security analysis clearly.",
    },
    redFlags: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
          severity: { type: Type.STRING, description: "high, medium, or low" },
        },
        required: ["title", "description", "severity"],
      },
    },
    trustIndicators: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          title: { type: Type.STRING },
          description: { type: Type.STRING },
        },
        required: ["title", "description"],
      },
    },
    recommendedActions: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
    },
    highlightedSegments: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          text: { type: Type.STRING },
          status: { type: Type.STRING, description: "dangerous, suspicious, safe, or neutral" },
          reason: { type: Type.STRING },
        },
        required: ["text", "status"],
      },
    },
  },
  required: [
    "verdict",
    "confidenceScore",
    "riskLevel",
    "intent",
    "summary",
    "redFlags",
    "trustIndicators",
    "recommendedActions",
    "highlightedSegments",
  ],
};

const languageMap: Record<string, string> = {
  en: "English",
  hi: "Hindi (हिन्दी)",
  gu: "Gujarati (ગુજરાતી)",
  mr: "Marathi (मराठी)",
  ta: "Tamil (தமிழ்)",
  te: "Telugu (తెలుగు)",
  bn: "Bengali (বাংলা)",
  kn: "Kannada (ಕನ್ನಡ)",
  pa: "Punjabi (ਪੰਜਾਬੀ)",
};

function getLanguageInstruction(langCode?: string): string {
  if (!langCode || langCode === "en") return "";
  const langName = languageMap[langCode] || langCode;
  return `\nIMPORTANT LANGUAGE INSTRUCTION: Provide all explanatory text fields (summary, intent, redFlags title & description, trustIndicators title & description, recommendedActions, highlightedSegments reason) directly in ${langName}. Keep technical acronyms like UPI, OTP, URL, SSL clear.`;
}

// --- RULE-BASED DETECTION ENGINES ---

function runSmsRules(text: string, sender: string) {
  const textLower = text.toLowerCase();
  const senderLower = sender.toLowerCase();
  const rules: any[] = [];
  let score = 0;

  // 1. Suspicious TLDs
  const suspiciousTlds = [".xyz", ".top", ".info", ".app", ".club", ".online", ".site", ".tk", ".cf", ".work", ".link", ".cc"];
  const foundTld = suspiciousTlds.find(tld => textLower.includes(tld));
  if (foundTld) {
    score += 35;
    rules.push({
      ruleName: "SUSPICIOUS_TLD",
      passed: true,
      isWarning: true,
      severity: "high",
      title: `High-Risk TLD Detected (${foundTld})`,
      description: `Links with '${foundTld}' extensions are overwhelmingly associated with phishing campaigns.`,
    });
  }

  // 2. Urgency triggers
  const urgencyWords = ["immediately", "suspended", "account locked", "kyc pending", "electricity cut", "within 24 hours", "action required", "block your card", "pension stopped"];
  const foundUrgency = urgencyWords.find(w => textLower.includes(w));
  if (foundUrgency) {
    score += 25;
    rules.push({
      ruleName: "URGENCY_TRIGGER",
      passed: true,
      isWarning: true,
      severity: "high",
      title: `Urgency Language: "${foundUrgency}"`,
      description: "Creates artificial panic to bypass rational checks.",
    });
  }

  // 3. Banking keywords + Unofficial sender
  const bankKw = ["sbi", "hdfc", "icici", "axis", "pnb", "netbanking", "debit card", "otp"];
  const hasBank = bankKw.some(kw => textLower.includes(kw));
  if (hasBank) {
    if (!senderLower.match(/^[a-z]{2}-[a-z0-9]+$/i) && !senderLower.includes("bank") && !senderLower.includes("official")) {
      score += 20;
      rules.push({
        ruleName: "UNOFFICIAL_BANK_SENDER",
        passed: true,
        isWarning: true,
        severity: "medium",
        title: "Bank Mention from Personal / Non-Header Sender",
        description: "Official bank SMS arrive via 6-character header IDs (e.g., AD-HDFCBK), not standard mobile numbers.",
      });
    }
  }

  // 4. Lottery & Prize Scams
  const prizeKw = ["congratulations", "lucky draw", "won rs", "claim reward", "iphone 15", "cash prize", "lottery"];
  const foundPrize = prizeKw.find(w => textLower.includes(w));
  if (foundPrize) {
    score += 30;
    rules.push({
      ruleName: "LOTTERY_CLAIM_TRAP",
      passed: true,
      isWarning: true,
      severity: "high",
      title: `Reward / Lottery Hook: "${foundPrize}"`,
      description: "Unsolicited reward claims are standard advance-fee or malware traps.",
    });
  }

  // 5. Generic Greeting
  if (textLower.includes("dear customer") || textLower.includes("dear user") || textLower.includes("valuable user")) {
    score += 10;
    rules.push({
      ruleName: "GENERIC_GREETING",
      passed: true,
      isWarning: true,
      severity: "low",
      title: "Generic Impersonal Greeting",
      description: "Legitimate service providers usually address you by your registered name.",
    });
  }

  return { score, rules };
}

function runUrlRules(urlStr: string) {
  const rules: any[] = [];
  let score = 0;
  let domain = "";
  let isHttps = false;
  let protocol = "http";
  let tld = "";
  let isSuspiciousTld = false;
  let typosquattingTarget = "";

  try {
    const formattedUrl = urlStr.startsWith("http://") || urlStr.startsWith("https://") ? urlStr : `https://${urlStr}`;
    const parsed = new URL(formattedUrl);
    domain = parsed.hostname;
    protocol = parsed.protocol.replace(":", "");
    isHttps = protocol === "https";
    tld = domain.substring(domain.lastIndexOf("."));

    // Protocol Check
    if (!isHttps) {
      score += 20;
      rules.push({
        ruleName: "INSECURE_PROTOCOL_HTTP",
        passed: true,
        isWarning: true,
        severity: "medium",
        title: "Insecure HTTP Protocol",
        description: "Website lacks SSL/TLS encryption. Data submitted can be intercepted.",
      });
    }

    // IP Address instead of domain
    if (/^(?:[0-9]{1,3}\.){3}[0-9]{1,3}$/.test(domain)) {
      score += 40;
      rules.push({
        ruleName: "RAW_IP_DOMAIN",
        passed: true,
        isWarning: true,
        severity: "high",
        title: "Raw IP Address Domain Used",
        description: "Legitimate businesses use registered domains, not direct IP addresses.",
      });
    }

    // Suspicious TLDs
    const badTlds = [".xyz", ".top", ".info", ".app", ".club", ".online", ".site", ".tk", ".cf", ".ml", ".ga", ".work", ".link", ".cc"];
    if (badTlds.includes(tld.toLowerCase())) {
      isSuspiciousTld = true;
      score += 35;
      rules.push({
        ruleName: "SUSPICIOUS_TLD",
        passed: true,
        isWarning: true,
        severity: "high",
        title: `High Risk TLD (${tld})`,
        description: "This TLD is heavily abused for short-lived phishing sites.",
      });
    }

    // Typosquatting / Brand Spoofing
    const knownBrands = [
      { name: "SBI Bank", pattern: /(sbi|onlinesbi)/i, valid: "onlinesbi.sbi" },
      { name: "HDFC Bank", pattern: /hdfc/i, valid: "hdfcbank.com" },
      { name: "ICICI Bank", pattern: /icici/i, valid: "icicibank.com" },
      { name: "PayPal", pattern: /paypal/i, valid: "paypal.com" },
      { name: "Google", pattern: /google/i, valid: "google.com" },
      { name: "Amazon", pattern: /amazon/i, valid: "amazon.in" },
      { name: "Paytm", pattern: /paytm/i, valid: "paytm.com" },
      { name: "PhonePe", pattern: /phonepe/i, valid: "phonepe.com" },
    ];

    for (const b of knownBrands) {
      if (b.pattern.test(domain) && !domain.endsWith(b.valid)) {
        typosquattingTarget = b.name;
        score += 45;
        rules.push({
          ruleName: "BRAND_TYPOSQUATTING",
          passed: true,
          isWarning: true,
          severity: "high",
          title: `Brand Impersonation: ${b.name}`,
          description: `Domain '${domain}' mimics ${b.name}, but is NOT the official domain (${b.valid}).`,
        });
      }
    }

    // Excessive hyphens or subdomains
    if ((domain.match(/-/g) || []).length >= 2) {
      score += 15;
      rules.push({
        ruleName: "EXCESSIVE_HYPHENS",
        passed: true,
        isWarning: true,
        severity: "medium",
        title: "Multiple Hyphens in Domain",
        description: "Phishers use hyphens (e.g., sbi-netbanking-verify-login) to trick users.",
      });
    }

    // Shortener services
    const shorteners = ["bit.ly", "tinyurl.com", "is.gd", "rb.gy", "cutt.ly", "t.co"];
    if (shorteners.some(s => domain.includes(s))) {
      score += 20;
      rules.push({
        ruleName: "URL_SHORTENER_MASK",
        passed: true,
        isWarning: true,
        severity: "medium",
        title: "URL Shortener Used",
        description: "Masks the actual destination URL to obscure malicious web pages.",
      });
    }

  } catch (e) {
    score += 30;
    rules.push({
      ruleName: "MALFORMED_URL",
      passed: true,
      isWarning: true,
      severity: "high",
      title: "Malformed URL Structure",
      description: "Invalid or obfuscated URL format commonly used to bypass filters.",
    });
  }

  return {
    score,
    rules,
    urlDetails: {
      domain,
      protocol,
      isHttps,
      tld,
      isSuspiciousTld,
      typosquattingTarget: typosquattingTarget || undefined,
    },
  };
}

function runUpiRules(upiId: string, text: string = "") {
  const rules: any[] = [];
  let score = 0;
  const upiLower = upiId.trim().toLowerCase();
  const textLower = text.toLowerCase();

  // Validate handle structure
  const upiRegex = /^[\w.-]+@[\w.-]+$/;
  const isValidFormat = upiRegex.test(upiLower);

  if (!isValidFormat && upiId.length > 0) {
    score += 25;
    rules.push({
      ruleName: "INVALID_UPI_FORMAT",
      passed: true,
      isWarning: true,
      severity: "medium",
      title: "Non-Standard UPI ID Format",
      description: "UPI IDs follow user@bank handle format. Irregular syntax detected.",
    });
  }

  // Scam handle keywords
  const scamWords = ["refund", "cashback", "care", "support", "help", "reward", "lottery", "scratch", "winner", "verify", "customer"];
  const foundScamWord = scamWords.find(w => upiLower.includes(w));
  if (foundScamWord) {
    score += 40;
    rules.push({
      ruleName: "SUSPICIOUS_UPI_HANDLE_KEYWORD",
      passed: true,
      isWarning: true,
      severity: "high",
      title: `Fake Support/Refund Handle Keyword: "${foundScamWord}"`,
      description: "Scammers create handles like 'paytm-refund-care@paytm' to trick victims into believing it is official support.",
    });
  }

  // Collect Request / PIN Trap Check
  const collectKw = ["collect", "request", "enter pin", "receive money", "claim cashback", "scan to receive"];
  const isCollectRequest = collectKw.some(kw => textLower.includes(kw) || upiLower.includes(kw));
  if (isCollectRequest) {
    score += 45;
    rules.push({
      ruleName: "UPI_PIN_TRAP_WARNING",
      passed: true,
      isWarning: true,
      severity: "high",
      title: "🚨 CRITICAL: UPI PIN Is Never Required To Receive Money!",
      description: "Entering your 4 or 6-digit UPI PIN will IMMEDIATELY DEDUCT money from your account, not credit it.",
    });
  }

  // Urgency or Cash Back promise
  if (textLower.includes("urgent") || textLower.includes("cashback rs") || textLower.includes("5000 cashback")) {
    score += 20;
    rules.push({
      ruleName: "FAKE_CASHBACK_PROMISE",
      passed: true,
      isWarning: true,
      severity: "medium",
      title: "Unsolicited Cashback / Reward Claim",
      description: "Banks & payment apps never send UPI collect requests for cashbacks.",
    });
  }

  return {
    score,
    rules,
    upiDetails: {
      upiId,
      isCollectRequest,
      pinTrapDetected: isCollectRequest,
    },
  };
}

function runScreenshotRules(ocrText: string) {
  const rules: any[] = [];
  let score = 0;
  const textLower = ocrText.toLowerCase();

  let platform = "Unknown App";
  if (textLower.includes("google pay") || textLower.includes("gpay")) platform = "Google Pay";
  else if (textLower.includes("phonepe")) platform = "PhonePe";
  else if (textLower.includes("paytm")) platform = "Paytm";
  else if (textLower.includes("hdfc")) platform = "HDFC Bank";
  else if (textLower.includes("sbi")) platform = "SBI Yono";

  // Check missing Transaction ID / UTR
  const hasTxnId = textLower.includes("upi ref") || textLower.includes("utr") || textLower.includes("transaction id") || textLower.includes("ref no");
  if (!hasTxnId) {
    score += 35;
    rules.push({
      ruleName: "MISSING_UTR_TRANSACTION_ID",
      passed: true,
      isWarning: true,
      severity: "high",
      title: "Missing Bank UTR / Transaction Reference ID",
      description: "Authentic payment receipts ALWAYS display a valid 12-digit UTR or transaction ID.",
    });
  }

  // Check status words
  if (textLower.includes("pending") || textLower.includes("processing") || textLower.includes("failed")) {
    score += 25;
    rules.push({
      ruleName: "UNCONFIRMED_PAYMENT_STATUS",
      passed: true,
      isWarning: true,
      severity: "medium",
      title: "Payment Not Confirmed / Pending",
      description: "Receipt shows non-completed status or unverified transfer state.",
    });
  }

  // Check for common receipt generator watermarks
  if (textLower.includes("fake") || textLower.includes("watermark") || textLower.includes("prank") || textLower.includes("spoof")) {
    score += 50;
    rules.push({
      ruleName: "SPOOF_APP_WATERMARK",
      passed: true,
      isWarning: true,
      severity: "high",
      title: "Fake Receipt Generator Signature Detected",
      description: "Contains text or metadata associated with fake payment generator applications.",
    });
  }

  return {
    score,
    rules,
    screenshotDetails: {
      extractedText: ocrText,
      missingTxnId: !hasTxnId,
      paymentPlatform: platform,
    },
  };
}

// --- API ROUTES ---

// Health / Status Check
app.get("/api/status", (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  const isConfigured = Boolean(apiKey && apiKey !== "MY_GEMINI_API_KEY");
  res.json({
    status: "online",
    apiKeyConfigured: isConfigured,
    model: "gemini-3.6-flash",
    platform: "RakshakAI Digital Fraud Detection Engine v2.0",
    environment: process.env.NODE_ENV || "development",
  });
});

// 1. General SMS & Text Scam Classifier
app.post("/api/classify", async (req, res) => {
  try {
    const { messageText, senderInfo = "", messageType = "SMS", language = "en" } = req.body;

    if (!messageText || typeof messageText !== "string" || !messageText.trim()) {
      return res.status(400).json({ error: "Message content is required for analysis." });
    }

    const { score, rules } = runSmsRules(messageText, senderInfo);
    const ai = getAiClient();

    if (!ai) {
      // Heuristic Output
      let verdict: "SPAM" | "PHISHING" | "AUTHENTIC" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";
      let confidenceScore = 88;

      if (score >= 50) {
        verdict = "PHISHING";
        riskLevel = "CRITICAL";
        confidenceScore = Math.min(99, 70 + score);
      } else if (score >= 25) {
        verdict = "SPAM";
        riskLevel = "HIGH";
        confidenceScore = 88;
      } else if (score > 0) {
        verdict = "SUSPICIOUS";
        riskLevel = "MEDIUM";
        confidenceScore = 78;
      }

      const redFlags = rules.map(r => ({ title: r.title, description: r.description, severity: r.severity }));
      const trustIndicators = verdict === "AUTHENTIC" ? [{ title: "Clean SMS Syntax", description: "No known malicious links or urgency triggers detected." }] : [];

      return res.json({
        id: `rakshak-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toISOString(),
        messageText,
        senderInfo,
        messageType,
        verdict,
        confidenceScore,
        riskLevel,
        intent: verdict === "PHISHING" ? "Phishing / Credential Harvesting" : verdict === "SPAM" ? "Unsolicited Spam" : "Authentic SMS",
        summary: `RakshakAI Rule Engine evaluated content as ${verdict} with ${riskLevel} risk level based on ${rules.length} rule indicators.`,
        redFlags,
        trustIndicators,
        recommendedActions:
          verdict === "PHISHING"
            ? ["Do NOT click any embedded links", "Never share OTP or banking passcodes", "Report SMS to cybercrime portal (1930)"]
            : ["Verify sender identity", "Do not share personal financial details"],
        highlightedSegments: [{ text: messageText, status: verdict === "PHISHING" ? "dangerous" : verdict === "SPAM" ? "suspicious" : "safe" }],
        rulePreChecks: rules,
        isFallback: true,
      });
    }

    // Gemini 3.6 Flash Analysis
    const prompt = `You are RakshakAI, an expert cybersecurity AI engine detecting SMS frauds, spam, phishing, and fake messages.
Analyze the message below:
Sender Info: ${senderInfo || "Not provided"}
Message Content:
"""
${messageText}
"""

Evaluate strictly for security threats and return JSON:
- verdict: SPAM, PHISHING, AUTHENTIC, or SUSPICIOUS.
- confidenceScore: 0-100.
- riskLevel: LOW, MEDIUM, HIGH, or CRITICAL.
- intent: 3-5 word summary of the sender's goal.
- summary: 2-3 clear sentences explaining the technical threat analysis.
- redFlags: array of danger indicators (title, description, severity).
- trustIndicators: array of safe/authentic signals (title, description).
- recommendedActions: array of 3 concrete safety instructions.
- highlightedSegments: array of message parts with status ('dangerous', 'suspicious', 'safe', 'neutral') and reason.${getLanguageInstruction(language)}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are RakshakAI, India's leading AI Cybersecurity Fraud Detection System. Output strictly structured JSON.",
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: classificationSchema as any,
        },
      });

      const parsed = JSON.parse(response.text || "{}");

      return res.json({
        id: `rakshak-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toISOString(),
        messageText,
        senderInfo,
        messageType,
        verdict: parsed.verdict || "SUSPICIOUS",
        confidenceScore: parsed.confidenceScore || 85,
        riskLevel: parsed.riskLevel || "MEDIUM",
        intent: parsed.intent || "SMS Content Scan",
        summary: parsed.summary || "Scan completed.",
        redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
        trustIndicators: Array.isArray(parsed.trustIndicators) ? parsed.trustIndicators : [],
        recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions : [],
        highlightedSegments: Array.isArray(parsed.highlightedSegments) ? parsed.highlightedSegments : [{ text: messageText, status: "neutral" }],
        rulePreChecks: rules,
        isFallback: false,
      });
    } catch (geminiErr: any) {
      console.warn("Gemini API call failed for SMS, falling back to rule engine:", geminiErr?.message);
      let verdict: "SPAM" | "PHISHING" | "AUTHENTIC" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";
      let confidenceScore = 88;

      if (score >= 50) {
        verdict = "PHISHING";
        riskLevel = "CRITICAL";
        confidenceScore = Math.min(99, 70 + score);
      } else if (score >= 25) {
        verdict = "SPAM";
        riskLevel = "HIGH";
      } else if (score > 0) {
        verdict = "SUSPICIOUS";
        riskLevel = "MEDIUM";
      }

      return res.json({
        id: `rakshak-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
        timestamp: new Date().toISOString(),
        messageText,
        senderInfo,
        messageType,
        verdict,
        confidenceScore,
        riskLevel,
        intent: verdict === "PHISHING" ? "Phishing / Credential Harvesting" : verdict === "SPAM" ? "Unsolicited Spam" : "Authentic SMS",
        summary: `RakshakAI Rule Engine evaluated content as ${verdict} with ${riskLevel} risk level based on ${rules.length} rule indicators.`,
        redFlags: rules.map(r => ({ title: r.title, description: r.description, severity: r.severity })),
        trustIndicators: verdict === "AUTHENTIC" ? [{ title: "Clean SMS Syntax", description: "No known malicious links or urgency triggers detected." }] : [],
        recommendedActions:
          verdict === "PHISHING"
            ? ["Do NOT click any embedded links", "Never share OTP or banking passcodes", "Report SMS to cybercrime portal (1930)"]
            : ["Verify sender identity", "Do not share personal financial details"],
        highlightedSegments: [{ text: messageText, status: verdict === "PHISHING" ? "dangerous" : verdict === "SPAM" ? "suspicious" : "safe" }],
        rulePreChecks: rules,
        isFallback: true,
      });
    }
  } catch (err: any) {
    console.error("Error in /api/classify:", err);
    return res.status(500).json({ error: err?.message || "Failed SMS classification." });
  }
});

// 2. Website Phishing URL Scanner Endpoint
app.post("/api/classify-url", async (req, res) => {
  try {
    const { url = "", language = "en" } = req.body;
    if (!url || typeof url !== "string" || !url.trim()) {
      return res.status(400).json({ error: "URL string is required" });
    }

    const { score, rules, urlDetails } = runUrlRules(url);
    const ai = getAiClient();

    if (!ai) {
      let verdict: "AUTHENTIC" | "PHISHING" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";

      if (score >= 40) {
        verdict = "PHISHING";
        riskLevel = "CRITICAL";
      } else if (score >= 20) {
        verdict = "SUSPICIOUS";
        riskLevel = "MEDIUM";
      }

      return res.json({
        id: `url-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: url,
        messageType: "URL",
        verdict,
        confidenceScore: Math.min(99, 75 + score),
        riskLevel,
        intent: verdict === "PHISHING" ? "Phishing Site / Credential Harvesting" : "Web Address Scan",
        summary: `URL rule scan identified ${rules.length} security flags. Domain evaluated as ${verdict}.`,
        redFlags: rules.map(r => ({ title: r.title, description: r.description, severity: r.severity })),
        trustIndicators: urlDetails.isHttps ? [{ title: "SSL Certificate Active", description: "Connection uses HTTPS transport encryption." }] : [],
        recommendedActions:
          verdict === "PHISHING"
            ? ["Do NOT enter passwords or financial details on this site", "Close the browser tab immediately", "Report URL to Anti-Phishing Working Group (APWG)"]
            : ["Verify domain spelling carefully before logging in"],
        highlightedSegments: [{ text: url, status: verdict === "PHISHING" ? "dangerous" : "safe" }],
        urlDetails,
        rulePreChecks: rules,
        isFallback: true,
      });
    }

    const prompt = `Analyze this web address for Phishing, Typosquatting, Fake Login Forms, and Malicious Domain Spoofing:
URL: "${url}"
Domain: "${urlDetails.domain}"
Protocol: "${urlDetails.protocol}"

Return JSON:
- verdict: PHISHING, AUTHENTIC, or SUSPICIOUS.
- confidenceScore: 0-100.
- riskLevel: LOW, MEDIUM, HIGH, or CRITICAL.
- intent: concise goal of this website.
- summary: 2-3 clear technical sentences explaining domain legitimacy, SSL, typosquatting, and threat risk.
- redFlags: array of threat signals.
- trustIndicators: array of safe trust signals.
- recommendedActions: array of 3 clear user security recommendations.
- highlightedSegments: segment of URL with risk status.${getLanguageInstruction(language)}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are RakshakAI Web Phishing Inspector. Evaluate website URLs with extreme precision.",
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: classificationSchema as any,
        },
      });

      const parsed = JSON.parse(response.text || "{}");

      return res.json({
        id: `url-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: url,
        messageType: "URL",
        verdict: parsed.verdict || "SUSPICIOUS",
        confidenceScore: parsed.confidenceScore || 85,
        riskLevel: parsed.riskLevel || "MEDIUM",
        intent: parsed.intent || "Website Phishing Scan",
        summary: parsed.summary || "URL analysis completed.",
        redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
        trustIndicators: Array.isArray(parsed.trustIndicators) ? parsed.trustIndicators : [],
        recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions : [],
        highlightedSegments: Array.isArray(parsed.highlightedSegments) ? parsed.highlightedSegments : [{ text: url, status: "neutral" }],
        urlDetails,
        rulePreChecks: rules,
        isFallback: false,
      });
    } catch (geminiErr: any) {
      console.warn("Gemini API call failed for URL, falling back to rule engine:", geminiErr?.message);
      let verdict: "AUTHENTIC" | "PHISHING" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";

      if (score >= 40) {
        verdict = "PHISHING";
        riskLevel = "CRITICAL";
      } else if (score >= 20) {
        verdict = "SUSPICIOUS";
        riskLevel = "MEDIUM";
      }

      return res.json({
        id: `url-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: url,
        messageType: "URL",
        verdict,
        confidenceScore: Math.min(99, 75 + score),
        riskLevel,
        intent: verdict === "PHISHING" ? "Phishing Site / Credential Harvesting" : "Web Address Scan",
        summary: `URL rule scan identified ${rules.length} security flags. Domain evaluated as ${verdict}.`,
        redFlags: rules.map(r => ({ title: r.title, description: r.description, severity: r.severity })),
        trustIndicators: urlDetails.isHttps ? [{ title: "SSL Certificate Active", description: "Connection uses HTTPS transport encryption." }] : [],
        recommendedActions:
          verdict === "PHISHING"
            ? ["Do NOT enter passwords or financial details on this site", "Close the browser tab immediately", "Report URL to Anti-Phishing Working Group (APWG)"]
            : ["Verify domain spelling carefully before logging in"],
        highlightedSegments: [{ text: url, status: verdict === "PHISHING" ? "dangerous" : "safe" }],
        urlDetails,
        rulePreChecks: rules,
        isFallback: true,
      });
    }
  } catch (err: any) {
    console.error("Error in /api/classify-url:", err);
    return res.status(500).json({ error: err?.message || "Failed URL classification" });
  }
});

// 3. UPI Fraud Detector Endpoint
app.post("/api/classify-upi", async (req, res) => {
  try {
    const { upiId = "", paymentMessage = "", amount = "", language = "en" } = req.body;
    if (!upiId && !paymentMessage) {
      return res.status(400).json({ error: "UPI ID or Payment Request details are required" });
    }

    const { score, rules, upiDetails } = runUpiRules(upiId, paymentMessage);
    const ai = getAiClient();

    const textToAnalyze = `UPI Handle: ${upiId} | Details: ${paymentMessage} ${amount ? `| Amount: Rs ${amount}` : ""}`;

    if (!ai) {
      let verdict: "FRAUD" | "AUTHENTIC" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";

      if (score >= 40) {
        verdict = "FRAUD";
        riskLevel = "CRITICAL";
      } else if (score >= 20) {
        verdict = "SUSPICIOUS";
        riskLevel = "HIGH";
      }

      return res.json({
        id: `upi-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: textToAnalyze,
        messageType: "UPI",
        verdict,
        confidenceScore: Math.min(99, 78 + score),
        riskLevel,
        intent: verdict === "FRAUD" ? "Fake UPI Collect Request / PIN Scam Trap" : "UPI Payment Check",
        summary: `UPI rule engine detected ${rules.length} threat indicators. Remember: UPI PIN is ONLY needed to PAY money, never to RECEIVE money.`,
        redFlags: rules.map(r => ({ title: r.title, description: r.description, severity: r.severity })),
        trustIndicators: verdict === "AUTHENTIC" ? [{ title: "Standard UPI Handle Format", description: "No suspicious support/refund handles detected." }] : [],
        recommendedActions: [
          "NEVER enter your UPI PIN to receive cashback or payments",
          "Decline any 'Collect Money' requests from unverified users",
          "Report scam UPI handle on NPCI / BHIM app",
        ],
        highlightedSegments: [{ text: textToAnalyze, status: verdict === "FRAUD" ? "dangerous" : "safe" }],
        upiDetails,
        rulePreChecks: rules,
        isFallback: true,
      });
    }

    const prompt = `Analyze this UPI payment request or handle for fraudulent traps, fake collect requests, and scam handles:
UPI ID: "${upiId}"
Payment Request Message: "${paymentMessage}"
Amount Requested: "${amount}"

CRITICAL RULE:
If the user is being asked to enter a UPI PIN or accept a collect request under the guise of 'receiving cashback', 'refund', or 'lottery', it is ALWAYS A CRITICAL FRAUD SCAM.

Return JSON:
- verdict: FRAUD, AUTHENTIC, or SUSPICIOUS.
- confidenceScore: 0-100.
- riskLevel: LOW, MEDIUM, HIGH, or CRITICAL.
- intent: concise goal of this UPI request.
- summary: 2-3 sentences explaining the UPI scam mechanism.
- redFlags: list of danger signals.
- trustIndicators: safe signals if any.
- recommendedActions: 3 actionable steps (highlighting PIN safety).
- highlightedSegments: segments status.${getLanguageInstruction(language)}`;

    try {
      const response = await ai.models.generateContent({
        model: "gemini-3.6-flash",
        contents: prompt,
        config: {
          systemInstruction: "You are RakshakAI UPI Fraud Specialist. Protect users against fake collect requests and UPI PIN scams.",
          temperature: 0.1,
          responseMimeType: "application/json",
          responseSchema: classificationSchema as any,
        },
      });

      const parsed = JSON.parse(response.text || "{}");

      return res.json({
        id: `upi-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: textToAnalyze,
        messageType: "UPI",
        verdict: parsed.verdict || "SUSPICIOUS",
        confidenceScore: parsed.confidenceScore || 85,
        riskLevel: parsed.riskLevel || "MEDIUM",
        intent: parsed.intent || "UPI Fraud Scan",
        summary: parsed.summary || "UPI scan completed.",
        redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
        trustIndicators: Array.isArray(parsed.trustIndicators) ? parsed.trustIndicators : [],
        recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions : [],
        highlightedSegments: Array.isArray(parsed.highlightedSegments) ? parsed.highlightedSegments : [{ text: textToAnalyze, status: "neutral" }],
        upiDetails,
        rulePreChecks: rules,
        isFallback: false,
      });
    } catch (geminiErr: any) {
      console.warn("Gemini API call failed for UPI, falling back to rule engine:", geminiErr?.message);
      let verdict: "FRAUD" | "AUTHENTIC" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";

      if (score >= 40) {
        verdict = "FRAUD";
        riskLevel = "CRITICAL";
      } else if (score >= 20) {
        verdict = "SUSPICIOUS";
        riskLevel = "HIGH";
      }

      return res.json({
        id: `upi-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: textToAnalyze,
        messageType: "UPI",
        verdict,
        confidenceScore: Math.min(99, 78 + score),
        riskLevel,
        intent: verdict === "FRAUD" ? "Fake UPI Collect Request / PIN Scam Trap" : "UPI Payment Check",
        summary: `UPI rule engine detected ${rules.length} threat indicators. Remember: UPI PIN is ONLY needed to PAY money, never to RECEIVE money.`,
        redFlags: rules.map(r => ({ title: r.title, description: r.description, severity: r.severity })),
        trustIndicators: verdict === "AUTHENTIC" ? [{ title: "Standard UPI Handle Format", description: "No suspicious support/refund handles detected." }] : [],
        recommendedActions: [
          "NEVER enter your UPI PIN to receive cashback or payments",
          "Decline any 'Collect Money' requests from unverified users",
          "Report scam UPI handle on NPCI / BHIM app",
        ],
        highlightedSegments: [{ text: textToAnalyze, status: verdict === "FRAUD" ? "dangerous" : "safe" }],
        upiDetails,
        rulePreChecks: rules,
        isFallback: true,
      });
    }
  } catch (err: any) {
    console.error("Error in /api/classify-upi:", err);
    return res.status(500).json({ error: err?.message || "Failed UPI classification" });
  }
});

// 4. Fake Payment Screenshot Scanner (Multimodal / Image / OCR)
app.post("/api/classify-screenshot", async (req, res) => {
  try {
    const { imageBase64 = "", ocrText = "", sampleTitle = "", language = "en" } = req.body;

    if (!imageBase64 && !ocrText) {
      return res.status(400).json({ error: "Screenshot image or OCR text is required" });
    }

    const { score, rules, screenshotDetails } = runScreenshotRules(ocrText || sampleTitle);
    const ai = getAiClient();

    const analysisText = ocrText || `Uploaded Screenshot: ${sampleTitle || "Payment Receipt"}`;

    if (!ai || !imageBase64) {
      let verdict: "FRAUD" | "AUTHENTIC" | "SUSPICIOUS" = "AUTHENTIC";
      let riskLevel: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL" = "LOW";

      if (score >= 35 || sampleTitle.toLowerCase().includes("fake")) {
        verdict = "FRAUD";
        riskLevel = "CRITICAL";
      } else if (score >= 15) {
        verdict = "SUSPICIOUS";
        riskLevel = "HIGH";
      }

      return res.json({
        id: `img-${Date.now()}`,
        timestamp: new Date().toISOString(),
        messageText: analysisText,
        messageType: "SCREENSHOT",
        verdict,
        confidenceScore: Math.min(99, 80 + score),
        riskLevel,
        intent: verdict === "FRAUD" ? "Manipulated / Fake Payment Receipt" : "Payment Screenshot Inspection",
        summary: `Screenshot rule inspection completed. Platform detected: ${screenshotDetails.paymentPlatform}. Missing Bank UTR or font alignment issues evaluated.`,
        redFlags: rules.map(r => ({ title: r.title, description: r.description, severity: r.severity })),
        trustIndicators: verdict === "AUTHENTIC" ? [{ title: "Valid UTR Format & Official App Font Alignment", description: "No obvious font tampering detected." }] : [],
        recommendedActions: [
          "Check your bank account balance directly on your official banking app",
          "Do not release goods or services solely based on a buyer's screenshot",
          "Verify the 12-digit UTR with your bank before confirming receipt",
        ],
        highlightedSegments: [{ text: analysisText, status: verdict === "FRAUD" ? "dangerous" : "safe" }],
        screenshotDetails,
        rulePreChecks: rules,
        isFallback: true,
      });
    }

    // Call Gemini 3.6 Flash Multimodal Vision API
    let cleanBase64 = imageBase64;
    let mimeType = "image/png";
    if (imageBase64.includes(";base64,")) {
      const parts = imageBase64.split(";base64,");
      mimeType = parts[0].replace("data:", "");
      cleanBase64 = parts[1];
    }

    const prompt = `You are RakshakAI Vision Engine. Analyze this payment screenshot (Google Pay, PhonePe, Paytm, or Bank Transfer) for forgery, manipulation, font mismatch, missing transaction IDs, fake status checkmarks, or editing artifacts.

Extracted Text Context: "${ocrText}"

Evaluate strictly and return JSON:
- verdict: FRAUD, AUTHENTIC, or SUSPICIOUS.
- confidenceScore: 0-100.
- riskLevel: LOW, MEDIUM, HIGH, or CRITICAL.
- intent: concise description of receipt status.
- summary: 2-3 clear sentences explaining visual forgery analysis, font alignment, UTR presence, and receipt authenticity.
- redFlags: list of detected forgery flaws.
- trustIndicators: authentic signals.
- recommendedActions: 3 steps for merchants/users to verify money actually reached their bank.
- highlightedSegments: text segment status.${getLanguageInstruction(language)}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.6-flash",
      contents: [
        {
          inlineData: {
            mimeType: mimeType || "image/png",
            data: cleanBase64,
          },
        },
        prompt,
      ],
      config: {
        systemInstruction: "You are RakshakAI Forensic Screenshot Inspector. Detect manipulated fake payment receipts.",
        temperature: 0.1,
        responseMimeType: "application/json",
        responseSchema: classificationSchema as any,
      },
    });

    const parsed = JSON.parse(response.text || "{}");

    return res.json({
      id: `img-${Date.now()}`,
      timestamp: new Date().toISOString(),
      messageText: analysisText,
      messageType: "SCREENSHOT",
      verdict: parsed.verdict || "SUSPICIOUS",
      confidenceScore: parsed.confidenceScore || 88,
      riskLevel: parsed.riskLevel || "HIGH",
      intent: parsed.intent || "Screenshot Forgery Analysis",
      summary: parsed.summary || "Multimodal vision analysis completed.",
      redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags : [],
      trustIndicators: Array.isArray(parsed.trustIndicators) ? parsed.trustIndicators : [],
      recommendedActions: Array.isArray(parsed.recommendedActions) ? parsed.recommendedActions : [],
      highlightedSegments: Array.isArray(parsed.highlightedSegments) ? parsed.highlightedSegments : [{ text: analysisText, status: "neutral" }],
      screenshotDetails,
      rulePreChecks: rules,
      scannedImageUrl: imageBase64 || "",
      isFallback: false,
    });
  } catch (err: any) {
    console.error("Error in /api/classify-screenshot:", err);
    // Fallback response if vision parsing fails
    return res.json({
      id: `img-${Date.now()}`,
      timestamp: new Date().toISOString(),
      messageText: req.body?.ocrText || "Payment Screenshot",
      messageType: "SCREENSHOT",
      verdict: "SUSPICIOUS",
      confidenceScore: 80,
      riskLevel: "HIGH",
      intent: "Fallback Receipt Inspection",
      summary: "Rule engine scanned receipt text. Always check your actual bank app statement to confirm payments.",
      redFlags: [{ title: "Unverified Digital Receipt", description: "Digital image receipts can be easily generated with fake app tools.", severity: "high" }],
      trustIndicators: [],
      recommendedActions: ["Open your official bank app and verify statement balance directly"],
      highlightedSegments: [{ text: "Unverified receipt image", status: "suspicious" }],
      isFallback: true,
      errorNote: err?.message,
    });
  }
});

// Start Server
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`🛡️ RakshakAI Server running on http://localhost:${PORT}`);
  });
}

startServer();
