export type VerdictType = 'SPAM' | 'PHISHING' | 'AUTHENTIC' | 'SUSPICIOUS' | 'FRAUD';
export type RiskLevelType = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type MessageSourceType = 'SMS' | 'URL' | 'UPI' | 'SCREENSHOT' | 'EMAIL' | 'SOCIAL' | 'OTHER';

export interface RedFlag {
  title: string;
  description: string;
  severity: 'high' | 'medium' | 'low';
}

export interface TrustIndicator {
  title: string;
  description: string;
}

export interface HighlightedSegment {
  text: string;
  status: 'dangerous' | 'suspicious' | 'safe' | 'neutral';
  reason?: string;
}

export interface RulePreCheck {
  ruleName: string;
  passed: boolean; // true if trigger matched (red flag) or clean
  isWarning: boolean;
  severity: 'high' | 'medium' | 'low';
  title: string;
  description: string;
}

export interface ClassificationResult {
  id: string;
  timestamp: string;
  messageText: string;
  senderInfo?: string;
  messageType: MessageSourceType;
  verdict: VerdictType;
  confidenceScore: number; // 0 to 100
  riskLevel: RiskLevelType;
  intent: string;
  summary: string;
  redFlags: RedFlag[];
  trustIndicators: TrustIndicator[];
  recommendedActions: string[];
  highlightedSegments: HighlightedSegment[];
  rulePreChecks?: RulePreCheck[];
  isFallback?: boolean;
  errorNote?: string;
  scannedImageUrl?: string;

  // Specific domain details
  urlDetails?: {
    domain?: string;
    protocol?: string;
    isHttps?: boolean;
    tld?: string;
    isSuspiciousTld?: boolean;
    typosquattingTarget?: string;
    hasIPAddress?: boolean;
  };

  upiDetails?: {
    upiId?: string;
    payeeName?: string;
    isCollectRequest?: boolean;
    amountRequested?: string;
    pinTrapDetected?: boolean;
  };

  screenshotDetails?: {
    extractedText?: string;
    fontMismatchDetected?: boolean;
    missingTxnId?: boolean;
    paymentPlatform?: string; // Google Pay, PhonePe, Paytm, etc.
    tamperConfidence?: number;
  };
}

export interface SampleMessage {
  id: string;
  title: string;
  category: 'SMS' | 'URL' | 'UPI' | 'SCREENSHOT';
  messageType: MessageSourceType;
  senderInfo?: string;
  messageText: string;
  expectedVerdict: VerdictType;
  imageUrl?: string;
  description?: string;
}

export interface CustomRule {
  id: string;
  name: string;
  pattern: string; // e.g. "mycompany.com" or "urgent transfer"
  ruleType: 'whitelist' | 'blacklist';
  target: 'sender' | 'content' | 'link' | 'upi';
  action: 'force_authentic' | 'force_spam' | 'flag';
  enabled: boolean;
  createdAt: string;
}

export interface BatchItem {
  id: string;
  messageText: string;
  senderInfo?: string;
  status: 'pending' | 'analyzing' | 'completed' | 'error';
  result?: ClassificationResult;
  error?: string;
}
