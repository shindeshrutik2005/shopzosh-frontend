/* eslint-disable */
/*
 * Zoshie — Simplified ShopZosh FAQ Chatbot (20 Approved Intents)
 * Offline, deterministic, non-generative classical NLP powered by ZoshieNLP
 * and knowledge-base.js. Preserves full Step 17 artifacts in backups/step17/.
 */
(function (root) {
  "use strict";

  var KB = (typeof window !== "undefined" && window.ZOSHIE_KNOWLEDGE_BASE) ||
    (typeof globalThis !== "undefined" && globalThis.ZOSHIE_KNOWLEDGE_BASE) ||
    (typeof require === "function" ? (function () { try { return require("./knowledge-base.js"); } catch (e) { return null; } })() : null) || {
      welcomeMessage: "Hi there! I'm Zoshie, your ShopZosh assistant.",
      fallback: "Sorry, I don't have an answer for that yet.",
      quickActions: [],
      intents: []
    };

  var NLP_ENGINE = (typeof window !== "undefined" && window.ZoshieNLP) ||
    (typeof globalThis !== "undefined" && globalThis.ZoshieNLP) ||
    (typeof require === "function" ? (function () { try { return require("./nlp-engine.js"); } catch (e) { return null; } })() : null);

  var STOPWORDS = (NLP_ENGINE && NLP_ENGINE.STOPWORDS) || {
    i: true, me: true, my: true, we: true, the: true, a: true, an: true, is: true,
    are: true, was: true, be: true, to: true, of: true, for: true, on: true, in: true,
    at: true, by: true, with: true, how: true, what: true, when: true, where: true,
    can: true, do: true, does: true, please: true, tell: true, ka: true, ki: true,
    ke: true, ko: true, se: true, hai: true, h: true, kya: true
  };
  var NEGATIONS = (NLP_ENGINE && NLP_ENGINE.NEGATIONS) || {
    not: true, no: true, never: true, cannot: true, nahi: true, nhi: true, nai: true
  };

  var INTENTS = Array.isArray(KB.intents) ? KB.intents.slice(0, 20) : [];
  var INTENT_BY_ID = {};
  INTENTS.forEach(function (item) { INTENT_BY_ID[item.id] = item; });

  function preprocessTokens(text) {
    if (NLP_ENGINE && NLP_ENGINE.pipeline) {
      return NLP_ENGINE.pipeline(text, "lemma", "unigram");
    }
    return String(text || "")
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, " ")
      .split(/\s+/)
      .filter(function (t) { return t && !STOPWORDS[t]; });
  }

  function rawNormalize(text) {
    if (NLP_ENGINE && NLP_ENGINE.normalizeText) {
      return NLP_ENGINE.normalizeText(text);
    }
    return String(text || "").toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
  }

  var NLP_INDEX = null;
  var NLP_VOCAB = {};
  function getIndex() {
    if (NLP_INDEX || !NLP_ENGINE || !NLP_ENGINE.buildIndex) return NLP_INDEX;
    NLP_INDEX = NLP_ENGINE.buildIndex(INTENTS, {
      representation: "tfidf",
      morph: "lemma",
      scoreMode: "max",
      spellCorrect: true
    });
    NLP_VOCAB = {};
    (NLP_INDEX.docs || []).forEach(function (doc) {
      var map = NLP_VOCAB[doc.intentId] || (NLP_VOCAB[doc.intentId] = {});
      (doc.tokens || []).forEach(function (t) { map[t] = true; });
    });
    return NLP_INDEX;
  }

  // Warm pattern tokens for exact & Stage-2 fallback matching
  var FALLBACK_ENTRIES = INTENTS.map(function (intent) {
    var patterns = (intent.keywords || []).map(function (kw) {
      var toks = preprocessTokens(kw);
      var uniq = [];
      var seen = {};
      toks.forEach(function (t) { if (!seen[t]) { seen[t] = true; uniq.push(t); } });
      return { raw: kw, norm: rawNormalize(kw), tokens: toks, uniq: uniq };
    });
    return { intent: intent, patterns: patterns };
  });

  function isExactPhraseOnly(raw, phrases) {
    var norm = rawNormalize(raw)
      .replace(/\b(zoshie|hi|hello|hey|plz|please|bro|bhai)\b/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (!norm) {
      return phrases.some(function (p) { return rawNormalize(raw).indexOf(p) !== -1; });
    }
    return phrases.some(function (p) { return rawNormalize(raw) === p; });
  }

  function detectConversationalSmallTalk(raw) {
    var norm = rawNormalize(raw);
    if (!norm) return null;
    // Strip optional polite address ("hi zoshie", "hello zoshie", "thanks zoshie")
    var core = norm.replace(/\bzoshie\b/g, "").replace(/\s+/g, " ").trim();
    var GREETINGS = ["hi", "hello", "hey", "hii", "hiii", "helo", "good morning", "good afternoon", "good evening", "namaste"];
    if (GREETINGS.indexOf(core) !== -1) {
      return {
        id: null,
        category: null,
        tier: "greeting",
        answer: "Hello! How can I help you with ShopZosh today? Choose a category below or ask one of our 20 supported FAQ questions.",
        links: []
      };
    }
    var THANKS = ["thanks", "thank you", "thank u", "thx", "ty", "shukriya", "dhanyawad"];
    if (THANKS.indexOf(core) !== -1) {
      return {
        id: null,
        category: null,
        tier: "thanks",
        answer: "You're welcome! Let me know if you have any other questions about ShopZosh.",
        links: []
      };
    }
    var BYES = ["bye", "goodbye", "see you", "cya"];
    if (BYES.indexOf(core) !== -1) {
      return {
        id: null,
        category: null,
        tier: "bye",
        answer: "Goodbye! Thanks for visiting ShopZosh.",
        links: []
      };
    }
    return null;
  }

  function detectDeclinedAction(raw, tokens) {
    if (/\b(cannot|cant|can't|unable|could not|couldn't|without)\b/i.test(String(raw || ""))) return null;
    var DECLINE_NEGS = { not: true, no: true, never: true, nahi: true, nhi: true, nai: true };
    var ACTIONS = { cancel: true, cncl: true, "return": true, retrn: true, rturn: true, exchange: true, exchng: true, "delete": true, delte: true };
    var negIdx = -1, actIdx = -1;
    for (var i = 0; i < tokens.length; i++) {
      if (negIdx === -1 && DECLINE_NEGS[tokens[i]]) negIdx = i;
      if (actIdx === -1 && ACTIONS[tokens[i]]) actIdx = i;
    }
    if (negIdx === -1 || actIdx === -1 || negIdx > actIdx || actIdx - negIdx > 5) return null;
    // Allow explicit follow-up request ("do not cancel, I want to track it") to fall through
    var FOLLOWUP_POSITIVE = { track: true, status: true, delivery: true, arrive: true };
    for (var k = actIdx + 1; k < tokens.length; k++) {
      if (FOLLOWUP_POSITIVE[tokens[k]]) return null;
    }
    return {
      id: null,
      category: null,
      tier: "safe-ack",
      answer: "Got it \u2014 Zoshie never makes account, order, or booking changes automatically. Let me know if you have another ShopZosh question.",
      links: []
    };
  }

  function buildFaqResult(intent, tier) {
    return {
      id: intent.id,
      category: intent.category,
      question: intent.question,
      answer: intent.answer,
      links: Array.isArray(intent.links) ? intent.links.slice() : [],
      tier: tier
    };
  }

  function applyPaymentDisambiguation(bestId, qTokens, candidates) {
    if (bestId !== "faq_payment_failed" && bestId !== "faq_payment_deducted") return bestId;
    var hasDeductCue = qTokens.some(function (t) {
      return ["deduct", "debit", "kat", "cut", "twice", "duplicate", "bank", "paise", "paisa", "money"].indexOf(t) !== -1;
    }) && !qTokens.some(function (t) { return t === "refund" || t === "trial"; });
    if (bestId === "faq_payment_failed" && hasDeductCue &&
        candidates.some(function (c) { return c.intentId === "faq_payment_deducted" && c.score >= 0.45; })) {
      return "faq_payment_deducted";
    }
    return bestId;
  }

  function matchIntent(rawMessage) {
    var raw = String(rawMessage || "").trim();
    if (!raw) {
      return { id: null, category: null, tier: "fallback", answer: KB.fallback, links: [] };
    }

    var smallTalk = detectConversationalSmallTalk(raw);
    if (smallTalk) return smallTalk;

    var qTokens = preprocessTokens(raw);
    var declined = detectDeclinedAction(raw, qTokens);
    if (declined) return declined;

    var normRaw = rawNormalize(raw);
    // 1. Exact pattern check (canonical FAQ questions & exact keyword phrases)
    for (var i = 0; i < FALLBACK_ENTRIES.length; i++) {
      var entry = FALLBACK_ENTRIES[i];
      if (rawNormalize(entry.intent.question) === normRaw) {
        return buildFaqResult(entry.intent, "exact");
      }
      for (var j = 0; j < entry.patterns.length; j++) {
        if (entry.patterns[j].norm && entry.patterns[j].norm === normRaw) {
          return buildFaqResult(entry.intent, "exact");
        }
      }
    }

    // 2. Primary classical NLP vector search (TF-IDF + cosine + spell correction + synonyms)
    var index = getIndex();
    if (index && index.search) {
      var res = index.search(raw);
      var tokens = (res && res.tokens) || qTokens;
      var ranked = (res && res.ranked) || [];
      if (ranked.length && tokens.length) {
        var top = ranked[0];
        var vocab = NLP_VOCAB[top.intentId] || {};
        var matched = 0;
        var seen = {};
        tokens.forEach(function (t) {
          if (seen[t]) return;
          seen[t] = true;
          if (vocab[t]) matched++;
        });
        var uniqCount = Object.keys(seen).length;
        var coverage = matched / Math.max(1, uniqCount);
        var secondScore = ranked.length > 1 ? ranked[1].score : 0;
        var margin = top.score - secondScore;

        // Require at least 1 strong matched content token and sufficient TF-IDF cosine score.
        // Multi-token queries allow slightly lower threshold when margin or matched >= 2 is strong.
        var confident = (top.score >= 0.48 && matched >= 2 && coverage >= 0.34) ||
          (top.score >= 0.62 && matched >= 1 && (uniqCount <= 2 || margin >= 0.08)) ||
          (top.score >= 0.42 && matched >= 2 && margin >= 0.12 && coverage >= 0.25);

        if (confident) {
          var chosenId = top.intentId;
          var hasTrialCue = tokens.some(function (t) { return t === "try" || t === "trial" || t === "bag" || t === "5" || t === "five"; });
          if (chosenId.indexOf("faq_trial_") === 0 && !hasTrialCue) {
            for (var ri = 1; ri < ranked.length; ri++) {
              if (ranked[ri].intentId.indexOf("faq_trial_") !== 0 && top.score - ranked[ri].score <= 0.18) {
                chosenId = ranked[ri].intentId;
                break;
              }
            }
          }
          chosenId = applyPaymentDisambiguation(chosenId, tokens, ranked);
          var chosen = INTENT_BY_ID[chosenId];
          if (chosen) return buildFaqResult(chosen, "nlp");
        }
      }
    }

    // 3. Weighted token/fuzzy overlap fallback
    if (qTokens.length) {
      var best = null;
      var qSet = {};
      qTokens.forEach(function (t) { qSet[t] = true; });
      FALLBACK_ENTRIES.forEach(function (entry) {
        entry.patterns.forEach(function (pat) {
          if (!pat.uniq.length) return;
          var hits = 0;
          pat.uniq.forEach(function (pt) {
            if (qSet[pt]) { hits++; return; }
            if (NLP_ENGINE && NLP_ENGINE.editDistance && pt.length >= 4) {
              for (var qi = 0; qi < qTokens.length; qi++) {
                if (qTokens[qi].length >= 4 && Math.abs(qTokens[qi].length - pt.length) <= 1 &&
                    NLP_ENGINE.editDistance(qTokens[qi], pt) <= 1) {
                  hits += 0.85;
                  break;
                }
              }
            }
          });
          var patCov = hits / pat.uniq.length;
          var qCov = hits / qTokens.length;
          if (hits >= 1.7 && patCov >= 0.5 && qCov >= 0.4) {
            var f1 = (2 * patCov * qCov) / (patCov + qCov);
            if (!best || f1 > best.score) {
              best = { intent: entry.intent, score: f1 };
            }
          }
        });
      });
      if (best && best.score >= 0.55) {
        return buildFaqResult(best.intent, "scoring");
      }
    }

    return { id: null, category: null, tier: "fallback", answer: KB.fallback, links: [] };
  }

  function createConversation() {
    return { turns: 0, lastCategory: null, lastIntentId: null };
  }

  function getCategoryFaqs(actionId) {
    var actions = KB.quickActions || [];
    var qa = null;
    for (var i = 0; i < actions.length; i++) {
      if (actions[i].id === actionId) { qa = actions[i]; break; }
    }
    if (!qa) return { action: null, faqs: [] };
    var faqs = (qa.faqIds || [])
      .map(function (id) { return INTENT_BY_ID[id]; })
      .filter(Boolean)
      .map(function (item) { return { id: item.id, question: item.question }; });
    return { action: qa, faqs: faqs };
  }

  function handleQuickActionRich(session, actionId, label) {
    var found = getCategoryFaqs(actionId);
    if (!found.action) {
      return {
        answer: "Pick a category below or type your ShopZosh question.",
        links: [],
        faqs: [],
        category: null
      };
    }
    if (session) {
      session.turns = (session.turns || 0) + 1;
      session.lastCategory = found.action.category;
    }
    return {
      answer: found.action.response,
      links: [],
      faqs: found.faqs,
      category: found.action.category
    };
  }

  function handleQuickAction(session, actionId, label) {
    var rich = handleQuickActionRich(session, actionId, label);
    if (!rich.faqs.length) return rich.answer;
    return rich.answer + "\n" + rich.faqs.map(function (f) { return "• " + f.question; }).join("\n");
  }

  function processUserMessageRich(session, rawInput) {
    var res = matchIntent(rawInput);
    if (session) {
      session.turns = (session.turns || 0) + 1;
      session.lastIntentId = res.id || null;
      session.lastCategory = res.category || null;
    }
    return res;
  }

  function processUserMessage(session, rawInput) {
    return processUserMessageRich(session, rawInput).answer;
  }

  function getBotReply(rawMessage) {
    return matchIntent(rawMessage).answer;
  }

  var API = {
    knowledgeBase: KB,
    intents: INTENTS,
    getReply: getBotReply,
    matchIntent: matchIntent,
    createConversation: createConversation,
    processUserMessage: processUserMessage,
    processUserMessageRich: processUserMessageRich,
    handleQuickAction: handleQuickAction,
    handleQuickActionRich: handleQuickActionRich,
    getCategoryFaqs: getCategoryFaqs,
    preprocessTokens: preprocessTokens
  };

  if (typeof window !== "undefined") {
    window.Zoshie = API;
  }
  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  }

  // Standalone HTML UI wiring (used by D:\Project\Zoshie-Chatbot\index.html)
  if (typeof document === "undefined") return;
  var toggleButton = document.getElementById("chatbotToggle");
  var chatWindow = document.getElementById("chatbotWindow");
  var closeButton = document.getElementById("closeChatbot");
  var messagesEl = document.getElementById("chatMessages");
  var form = document.getElementById("chatForm");
  var input = document.getElementById("userInput");
  var typingEl = document.getElementById("typingIndicator");
  var quickActionsEl = document.getElementById("quickActions");
  if (!toggleButton || !chatWindow || !messagesEl || !form || !input) return;

  var welcomed = false;
  var replyTimer = null;
  var conversation = createConversation();

  function scrollToBottom() {
    messagesEl.scrollTop = messagesEl.scrollHeight;
  }

  function addMessage(text, sender, opts) {
    opts = opts || {};
    var row = document.createElement("div");
    row.className = "message-row " + sender;

    var bubble = document.createElement("div");
    bubble.className = "bubble";
    bubble.textContent = text;

    if (sender === "bot" && Array.isArray(opts.links) && opts.links.length) {
      var linksWrap = document.createElement("div");
      linksWrap.className = "nav-links";
      opts.links.forEach(function (lnk) {
        var a = document.createElement("a");
        a.className = "nav-link-btn";
        a.href = "http://localhost:3001" + lnk.path;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.textContent = "Open " + lnk.label;
        linksWrap.appendChild(a);
      });
      bubble.appendChild(linksWrap);
    }

    if (sender === "bot" && Array.isArray(opts.faqs) && opts.faqs.length) {
      var faqWrap = document.createElement("div");
      faqWrap.className = "faq-chips";
      opts.faqs.forEach(function (faq) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "faq-chip-btn";
        btn.textContent = faq.question;
        btn.addEventListener("click", function () {
          addMessage(faq.question, "user");
          scheduleRichReply(processUserMessageRich(conversation, faq.question));
        });
        faqWrap.appendChild(btn);
      });
      bubble.appendChild(faqWrap);
    }

    row.appendChild(bubble);
    if (opts.beforeEl && opts.beforeEl.parentNode === messagesEl) {
      messagesEl.insertBefore(row, opts.beforeEl);
    } else {
      messagesEl.appendChild(row);
    }
    scrollToBottom();
  }

  function showTyping(show) {
    if (typingEl) typingEl.hidden = !show;
    if (show) scrollToBottom();
  }

  function scheduleRichReply(result) {
    showTyping(true);
    clearTimeout(replyTimer);
    replyTimer = setTimeout(function () {
      showTyping(false);
      addMessage(result.answer, "bot", { links: result.links, faqs: result.faqs });
    }, 320);
  }

  function openChat() {
    chatWindow.classList.add("is-open");
    toggleButton.classList.add("is-open");
    toggleButton.setAttribute("aria-expanded", "true");
    toggleButton.setAttribute("aria-label", "Close Zoshie chat");
    chatWindow.setAttribute("aria-hidden", "false");
    if (!welcomed) {
      welcomed = true;
      addMessage(KB.welcomeMessage, "bot", { beforeEl: quickActionsEl || null });
    }
    input.focus();
    scrollToBottom();
  }

  function closeChat() {
    chatWindow.classList.remove("is-open");
    toggleButton.classList.remove("is-open");
    toggleButton.setAttribute("aria-expanded", "false");
    toggleButton.setAttribute("aria-label", "Open Zoshie chat");
    chatWindow.setAttribute("aria-hidden", "true");
    toggleButton.focus();
  }

  function isOpen() {
    return chatWindow.classList.contains("is-open");
  }

  toggleButton.addEventListener("click", function () {
    if (isOpen()) closeChat();
    else openChat();
  });
  if (closeButton) closeButton.addEventListener("click", closeChat);

  if (quickActionsEl) {
    quickActionsEl.addEventListener("click", function (event) {
      var button = event.target.closest(".quick-action-btn");
      if (!button) return;
      var label = button.getAttribute("data-label") || button.textContent.trim();
      addMessage(label, "user");
      scheduleRichReply(handleQuickActionRich(conversation, button.getAttribute("data-action"), label));
    });
  }

  function sendUserMessage() {
    var text = input.value.trim();
    if (!text) return;
    addMessage(text, "user");
    input.value = "";
    scheduleRichReply(processUserMessageRich(conversation, text));
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();
    sendUserMessage();
  });

  input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
      event.preventDefault();
      sendUserMessage();
    }
  });

  if (typeof window !== "undefined") {
    window.Zoshie.open = openChat;
    window.Zoshie.close = closeChat;
    window.Zoshie.toggle = function () { isOpen() ? closeChat() : openChat(); };
    window.Zoshie.getContext = function () { return conversation; };
  }
})(typeof window !== "undefined" ? window : globalThis);
