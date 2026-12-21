/* eslint-disable */
/*
 * Zoshie classical NLP engine (Step 6)
 * -------------------------------------
 * A small, fully offline, dependency-free implementation of the classical
 * NLP pipeline taught in textbooks (no machine learning, no external data):
 *
 *   text normalization -> tokenization -> stop-word removal ->
 *   stemming (Porter) OR lemmatization (offline dictionary + rules) ->
 *   Bag of Words / TF-IDF vectors -> cosine similarity
 *
 * This module is the PRIMARY intent-matching stage in script.js: after a
 * full-sentence exact-match optimization, queries are ranked by cosine
 * similarity over these vectors and accepted only under tuned confidence /
 * ambiguity guards. Legacy fuzzy/scoring stages remain as controlled
 * fallbacks for cases the vector stage rejects (see NLP_IMPLEMENTATION.md).
 *
 * Works in the browser (window.ZoshieNLP) and in Node (module.exports).
 */
(function (global) {
  "use strict";

  /* ------------------------------------------------------------------ *
   * 1. Text normalization
   * ------------------------------------------------------------------ */

  // Contractions are expanded BEFORE punctuation is stripped so that
  // "don't" becomes the two meaningful tokens "do not" (the negation
  // "not" is kept - it changes the meaning of a question).
  // NB: the generic patterns REQUIRE the apostrophe. Without it,
  // "(\w+)n'?t" would also match ordinary words like "payment"
  // ("payme" + "nt") and "refund" would match "(\w+)'?d". Bare forms
  // without apostrophes (dont, cant) are handled as abbreviations.
  var CONTRACTIONS = [
    [/\bcan'?t\b/gi, "can not"],
    [/\bwon'?t\b/gi, "will not"],
    [/\bain'?t\b/gi, "is not"],
    [/\b(\w+)n't\b/gi, "$1 not"],
    [/\bcannot\b/gi, "can not"],
    [/\bi'?m\b/gi, "i am"],
    [/\byou'?re\b/gi, "you are"],
    [/\bhe'?s\b/gi, "he is"],
    [/\bshe'?s\b/gi, "she is"],
    [/\bit'?s\b/gi, "it is"],
    [/\bwe'?re\b/gi, "we are"],
    [/\bthey'?re\b/gi, "they are"],
    [/\bi'?ve\b/gi, "i have"],
    [/\bwe'?ve\b/gi, "we have"],
    [/\bthey'?ve\b/gi, "they have"],
    [/\bi'?ll\b/gi, "i will"],
    [/\bwe'?ll\b/gi, "we will"],
    [/\byou'?ll\b/gi, "you will"],
    [/\blet'?s\b/gi, "let us"],
    [/\b(\w+)'ve\b/gi, "$1 have"],
    [/\b(\w+)'re\b/gi, "$1 are"],
    [/\b(\w+)'ll\b/gi, "$1 will"],
    [/\b(\w+)'d\b/gi, "$1 would"],
    [/\b(\w+)'m\b/gi, "$1 am"],
    [/\b(\w+)'s\b/gi, "$1"]
  ];

  // Same chat abbreviations the main matcher already understands.
  // Step 9 additions: msg -> message, wht -> what, idk -> "do not know"
  // (multi-token expansion; "do" is later stop-word removed, "not" kept).
  var ABBREVIATIONS = {
    u: ["you"], ur: ["your"], yr: ["your"], r: ["are"],
    pls: ["please"], plz: ["please"], plzz: ["please"], thx: ["thanks"], tnx: ["thanks"],
    msg: ["message"], wht: ["what"], idk: ["do", "not", "know"],
    dnt: ["do", "not"], dont: ["do", "not"], cant: ["can", "not"], cnt: ["can", "not"],
    wont: ["will", "not"], havent: ["have", "not"], havnt: ["have", "not"], hasnt: ["have", "not"],
    didnt: ["did", "not"], doesnt: ["does", "not"], isnt: ["is", "not"],
    // Step 16: SMS / WhatsApp & Hinglish/Marathi contractions
    cn: ["can"], ma: ["my"], bt: ["but"], nt: ["not"], hw: ["how"],
    whr: ["where"], whrz: ["where", "is"], wen: ["when"], wil: ["will"], iz: ["is"],
    b4: ["before"], nd: ["and"], n: ["and"], frm: ["from"], fr: ["for"],
    dis: ["this"], dat: ["that"], ny: ["any"], hav: ["have"], hlp: ["help"],
    wana: ["want", "to"], wanna: ["want", "to"], bck: ["back"],
    acct: ["account"], acnt: ["account"], accnt: ["account"],
    nthng: ["nothing"], smthng: ["something"], vry: ["very"], mch: ["much"],
    tyme: ["time"], tymes: ["times"], mob: ["mobile"], lng: ["long"],
    kb: ["kab"], tk: ["till"], h: ["hai"],
    kr: ["kare"], kru: ["kare"], krna: ["kare"], krni: ["kare"], krne: ["kare"],
    skte: ["sakte"], kese: ["kaise"],
    kitne: ["many"], kitna: ["much"], kiti: ["many"],
    nhi: ["nahi"], nai: ["nahi"],
    plz: ["please"], pls: ["please"], chk: ["check"], msg: ["message"], ur: ["your"],
    usr: ["user"], prf: ["profile"], chkout: ["checkout"], pymt: ["payment"],
    amt: ["amount"], refnd: ["refund"], rtrn: ["return"], retrn: ["return"],
    exchng: ["exchange"], cmpln: ["complaint"], cmplnt: ["complaint"],
    nw: ["now"], ltr: ["later"], tmrw: ["tomorrow"],
    bnk: ["bank"], cme: ["come"], cmes: ["comes"], prcl: ["parcel"], pkg: ["package"], pckg: ["package"],
    shipmnt: ["shipment"], shpmnt: ["shipment"],
    rspndng: ["responding"], clickng: ["clicking"], crashng: ["crashing"],
    crete: ["create"], profle: ["profile"], bk: ["book"],
    shw: ["show"], budgt: ["budget"], belw: ["below"],
    mny: ["many"], dys: ["days"], dy: ["day"], til: ["till"]
  };

  function normalizeText(text) {
    return earlyNormalize(text).normalized;
  }

  /* Step 9 preprocessing stages (audit -> implementation). The early
   * stages run in this exact order and are recorded by preprocess():
   *   1 unicode_nfc            6 currency_symbol (₹ -> " rs ")
   *   2 html_entity_decode     7 contractions (incl. not-working ->
   *   3 html_tag_removal         unresponsive, & -> and)
   *   4 url_email_canon        8 sentence_tokenization
   *   5 lowercase              9 punctuation_removal
   *                            10 whitespace_normalization
   * Sentence tokenization runs BEFORE punctuation removal, otherwise
   * the . ! ? boundaries would already be gone. The flat `normalized`
   * string (sentences re-joined with one space) is what tokenize()
   * consumes, exactly as before Step 9. */
  var HTML_ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };
  function decodeHtmlEntities(s) {
    return String(s).replace(/&(#x[0-9a-fA-F]+|#\d+|[a-zA-Z]+);/g, function (m, body) {
      if (body.charAt(0) === "#") {
        var code = body.charAt(1) === "x" || body.charAt(1) === "X"
          ? parseInt(body.slice(2), 16) : parseInt(body.slice(1), 10);
        if (isNaN(code)) return m;
        try { return String.fromCodePoint(code); } catch (e) { return m; }
      }
      var named = HTML_ENTITIES[body.toLowerCase()];
      return named == null ? m : named;
    });
  }
  function stripHtmlTags(s) {
    return String(s).replace(/<[^>]*>/g, " ");
  }
  // URLs and email addresses collapse to ONE canonical token instead of
  // splattering into fragments ("gmail", "com", "https") that dilute the
  // query vector. The fact that a link/address was shared is preserved
  // ("link" / "email" are real vocabulary words); the address itself is
  // never needed for intent matching and is not stored anywhere.
  function canonicalizeUrlsEmails(s) {
    return String(s)
      .replace(/\b(?:https?:\/\/|www\.)[^\s<>"']+/gi, " link ")
      .replace(/\b[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+/g, " email ");
  }
  function splitSentences(s) {
    return String(s).split(/[.!?;\n]+|।/).map(function (x) { return x.trim(); }).filter(Boolean);
  }
  function earlyNormalize(text) {
    var stages = [];
    function snap(name, value) { stages.push({ stage: name, output: value }); }
    var s = String(text == null ? "" : text).normalize("NFC"); snap("unicode_nfc", s);
    s = decodeHtmlEntities(s); snap("html_entity_decode", s);
    s = stripHtmlTags(s); snap("html_tag_removal", s);
    s = canonicalizeUrlsEmails(s); snap("url_email_canonicalization", s);
    s = s.toLowerCase(); snap("lowercase", s);
    s = s.replace(/₹/g, " rs "); snap("currency_symbol", s);
    for (var i = 0; i < CONTRACTIONS.length; i++) s = s.replace(CONTRACTIONS[i][0], CONTRACTIONS[i][1]);
    // Functionality negations mean "error", not logical negation of the
    // topic: "payment not working" = payment error, "page not loading" =
    // page error. Canonicalizing here (identically in script.js) keeps the
    // negation guards meaningful for true negations ("not delivered").
    s = s.replace(/\bnot\s+(working|loading|opening|responding)\b/g, "unresponsive");
    s = s.replace(/\b(working|loading|opening|responding)\s+not\b/g, "unresponsive");
    s = s.replace(/&/g, " and ");
    snap("contraction_expansion", s);
    var sentences = splitSentences(s); snap("sentence_tokenization", sentences.join(" | "));
    // Anything that is not a letter (incl. Devanagari combining marks),
    // a number or whitespace becomes a word boundary.
    var punctStripped = sentences.map(function (sent) {
      return sent.replace(/[^\p{L}\p{M}\p{N}\s]/gu, " ");
    });
    snap("punctuation_removal", punctStripped.join(" | "));
    var cleaned = punctStripped.map(function (sent) { return sent.replace(/\s+/g, " ").trim(); }).filter(Boolean);
    var normalized = cleaned.join(" ");
    snap("whitespace_normalization", normalized);
    return { stages: stages, sentences: cleaned, normalized: normalized };
  }

  /* ------------------------------------------------------------------ *
   * 2. Tokenization
   * ------------------------------------------------------------------ */

  function collapseRepeatedChars(token) {
    if (!/^[a-z]{4,}$/.test(token) || /^x+[sl]$/.test(token) || !/(.)\1{2,}/.test(token)) return token;
    var single = token.replace(/(.)\1{2,}/g, "$1");
    if (STOPWORDS[single] || NEGATIONS[single] || ABBREVIATIONS[single] || TOKEN_SYNONYMS[single] || LEMMA_MAP[single] || VERB_LEMMAS[single]) return single;
    var dbl = token.replace(/(.)\1{2,}/g, "$1$1");
    if (STOPWORDS[dbl] || ABBREVIATIONS[dbl] || TOKEN_SYNONYMS[dbl] || LEMMA_MAP[dbl] || VERB_LEMMAS[dbl]) return dbl;
    return single;
  }

  function tokenize(text) {
    var raw = normalizeText(text).split(/\s+/).filter(Boolean);
    var out = [];
    for (var i = 0; i < raw.length; i++) {
      var tok = collapseRepeatedChars(raw[i]);
      var ab = ABBREVIATIONS[tok];
      if (ab) { for (var j = 0; j < ab.length; j++) out.push(ab[j]); }
      else out.push(tok);
    }
    return out;
  }

  /* ------------------------------------------------------------------ *
   * 3. Customized stop-word removal
   * ------------------------------------------------------------------ *
   * A small domain-customized list. Deliberately NOT removed:
   *  - negation words (not / no / never): "not working" != "working"
   *  - content words such as "try", "buy", "order", "pay"
   * A few Marathi question/function words are included for the same
   * reason the English ones are: they carry no topic information.
   */
  var STOPWORDS = {};
  ("the a an and or but if then else when at by for with about against between into of " +
    "through during before after above below to from up down in on off over under " +
    "per via within without upon among again further once here there yet every all any both each few more most other some such only " +
    "own same so than too very can will just should now is am are was were be been being " +
    "have has had having do does did doing would shall could may might must " +
    "i me my we our you your he him his she her it its they them their this that these those happen happenings " +
    "what which who whom whose why how when where please tell " +
    "someone somebody anyone anybody help show shows check see read get got want need view connect touch collection today tomorrow yesterday recent id shopzosh instead next possible asking " +
    "आहे आहेत मी तू तुम्ही मला तुला आणि च्या मध्ये वर काय कसे कुठे कधी का होते होता होत्या ला " +
    "hai hain kya ho raha rahi din dikhao ka ke ki ko se mein pe nahi " +
    "abhi tak par ke liye koi kare kar karu karna karni karne kaise sakte sakta hua hui hue hora mujhe mujko mala majhi majhe tula pan ajun aahe ahe na chahiye pahije batao bolo bhai yaar sir ji wala wali wale tu tum tumhi aap sathi madhe madhun ithe ethe sadhya paryant ahet aahet rha skta kisi krwa ye hye").split(/\s+/)
    .forEach(function (w) { STOPWORDS[w] = true; });

  var NEGATIONS = { not: true, no: true, never: true, cannot: true, nahi: true, nhi: true, nai: true };

  function removeStopwords(tokens) {
    var kept = tokens.filter(function (t) { return !STOPWORDS[t] || NEGATIONS[t]; });
    if (!kept.length && tokens.indexOf("help") !== -1) return ["help"];
    return kept;
  }

  /* ------------------------------------------------------------------ *
   * 4a. Porter stemming (Porter, 1980)
   * ------------------------------------------------------------------ *
   * Stems are crude roots: "payment" and "payments" both become
   * "payment", "failing"/"failed"/"fails" become "fail", but also
   * "happy" -> "happi" and "pay" -> "pai". That over-stemming is
   * harmless here because patterns and queries are stemmed alike.
   */

  function isConsonant(w, i) {
    var c = w.charAt(i);
    if (c === "a" || c === "e" || c === "i" || c === "o" || c === "u") return false;
    if (c === "y") return i === 0 ? true : !isConsonant(w, i - 1); // y is a vowel after a consonant
    return true;
  }
  function measure(w) { // the m in [C](VC)^m[V]
    var m = 0, i = 0, n = w.length;
    while (i < n && isConsonant(w, i)) i++;
    while (i < n) {
      while (i < n && !isConsonant(w, i)) i++;
      if (i >= n) break;
      m++;
      while (i < n && isConsonant(w, i)) i++;
    }
    return m;
  }
  function hasVowel(w) { for (var i = 0; i < w.length; i++) if (!isConsonant(w, i)) return true; return false; }
  function doubleCons(w) {
    var n = w.length;
    return n >= 2 && w.charAt(n - 1) === w.charAt(n - 2) && isConsonant(w, n - 1);
  }
  function cvc(w) { // *o : ends consonant-vowel-consonant, last not w/x/y
    var n = w.length;
    if (n < 3) return false;
    var a = w.charAt(n - 3), b = w.charAt(n - 2), c = w.charAt(n - 1);
    if (!isConsonant(w, n - 3) || isConsonant(w, n - 2) || !isConsonant(w, n - 1)) return false;
    return c !== "w" && c !== "x" && c !== "y";
  }
  function ends(w, suf) { return w.length >= suf.length && w.slice(w.length - suf.length) === suf; }
  function stemPart(w, suf) { return w.slice(0, w.length - suf.length); }

  function porterStem(word) {
    var w = String(word);
    if (w.length <= 2 || !/^[a-z]+$/.test(w)) return w; // numbers & non-English left intact

    /* Step 1a: plurals */
    if (ends(w, "sses")) w = w.slice(0, -2);                              // caresses -> caress
    else if (ends(w, "ies") || ends(w, "ied"))                            // ponies -> poni, ties -> tie
      w = stemPart(w, w.slice(-3)) + (w.length - 3 > 1 ? "i" : "ie");
    else if (ends(w, "ss")) { /* caress -> caress */ }
    else if (ends(w, "s")) w = w.slice(0, -1);                            // cats -> cat

    /* Step 1b: -eed / -ed / -ing */
    var flag = false;
    if (ends(w, "eed")) { if (measure(stemPart(w, "eed")) > 0) w = w.slice(0, -1); } // agreed -> agree
    else if (ends(w, "ed") && hasVowel(stemPart(w, "ed"))) { w = stemPart(w, "ed"); flag = true; }
    else if (ends(w, "ing") && hasVowel(stemPart(w, "ing"))) { w = stemPart(w, "ing"); flag = true; }
    if (flag) {
      if (ends(w, "at") || ends(w, "bl") || ends(w, "iz")) w = w + "e";  // conflated/troubled/sized
      else if (doubleCons(w) && !/[lsz]$/.test(w)) w = w.slice(0, -1);   // hopping -> hop
      else if (measure(w) === 1 && cvc(w)) w = w + "e";                  // filing -> file
    }

    /* Step 1c: terminal y */
    if (ends(w, "y") && hasVowel(stemPart(w, "y"))) w = w.slice(0, -1) + "i";

    /* Step 2 (m > 0 on the stem) */
    var step2 = [
      ["ational", "ate"], ["tional", "tion"], ["enci", "ence"], ["anci", "ance"],
      ["izer", "ize"], ["abli", "able"], ["alli", "al"], ["entli", "ent"],
      ["eli", "e"], ["ousli", "ous"], ["ization", "ize"], ["ation", "ate"],
      ["ator", "ate"], ["alism", "al"], ["iveness", "ive"], ["fulness", "ful"],
      ["ousness", "ous"], ["aliti", "al"], ["iviti", "ive"], ["biliti", "ble"], ["logi", "log"]
    ];
    for (var i = 0; i < step2.length; i++) {
      var suf2 = step2[i][0];
      if (ends(w, suf2)) {
        var pre2 = stemPart(w, suf2);
        if (suf2 === "logi" && !ends(pre2, "l")) break;
        if (measure(pre2) > 0) w = pre2 + step2[i][1];
        break;
      }
    }

    /* Step 3 (m > 0 on the stem) */
    var step3 = [["icate", "ic"], ["ative", ""], ["alize", "al"], ["iciti", "ic"], ["ical", "ic"], ["ful", ""], ["ness", ""]];
    for (var j = 0; j < step3.length; j++) {
      if (ends(w, step3[j][0])) {
        var pre3 = stemPart(w, step3[j][0]);
        if (measure(pre3) > 0) w = pre3 + step3[j][1];
        break;
      }
    }

    /* Step 4 (m > 1 on the stem) */
    var step4 = ["al", "ance", "ence", "er", "ic", "able", "ible", "ant", "ement", "ment", "ent", "ion", "ou", "ism", "ate", "iti", "ous", "ive", "ize"];
    for (var k = 0; k < step4.length; k++) {
      var suf4 = step4[k];
      if (ends(w, suf4)) {
        var pre4 = stemPart(w, suf4);
        var ok4 = measure(pre4) > 1;
        if (suf4 === "ion") ok4 = ok4 && (ends(pre4, "s") || ends(pre4, "t"));
        if (ok4) w = pre4;
        break;
      }
    }

    /* Step 5a */
    if (ends(w, "e")) {
      var pre5 = w.slice(0, -1), m5 = measure(pre5);
      if (m5 > 1 || (m5 === 1 && !cvc(pre5))) w = pre5;
    }
    /* Step 5b */
    if (measure(w) > 1 && doubleCons(w) && ends(w, "l")) w = w.slice(0, -1);
    return w;
  }

  /* ------------------------------------------------------------------ *
   * 4b. Lemmatization (offline dictionary + regular rules)
   * ------------------------------------------------------------------ *
   * A lemma is a real dictionary word ("better" -> "good",
   * "children" -> "child", "went" -> "go"). Without WordNet we use:
   *  1. a dictionary of irregular forms (domain-relevant ones included)
   *  2. regular suffix rules with undoubling and -e restoration driven
   *     by a small set of common English base verbs
   * Scope: English only. Devanagari / other tokens pass through intact.
   * This is honestly NOT a full lemmatizer - see NLP_IMPLEMENTATION.md.
   */
  var LEMMA_MAP = {
    men: "man", women: "woman", children: "child", people: "person",
    feet: "foot", teeth: "tooth", geese: "goose", mice: "mouse", lice: "louse",
    better: "good", best: "good", worse: "bad", worst: "bad",
    went: "go", gone: "go", ate: "eat", eaten: "eat", bought: "buy",
    brought: "bring", took: "take", taken: "take", paid: "pay",
    made: "make", found: "find", told: "tell", said: "say", sent: "send",
    kept: "keep", left: "leave", lost: "lose", sold: "sell", gave: "give",
    given: "give", came: "come", saw: "see", seen: "see", knew: "know",
    got: "get", gotten: "get", chose: "choose", drove: "drive", wore: "wear", worn: "wear",
    ran: "run", wrote: "write", written: "write", spoke: "speak", broke: "break",
    sizes: "size", shoes: "shoe", classes: "class", addresses: "address", kurtis: "kurti",
    "trying-on": "try on",
    // Exceptions where the regular -ed/-s rules destroy a base word:
    news: "news", need: "need", unwanted: "unwanted",
    // -ing pronouns: without these, "nothing" lemmatizes to "noth" and
    // spell correction then manufactures a fake negation "not".
    nothing: "nothing", something: "something", anything: "anything", everything: "everything",
    rating: "rating",
    succeed: "succeed", succeeded: "succeed", successful: "succeed"
  };
  // Common base verbs whose final -e is restored after -ing/-ed removal
  // (mak(e) -> making, creat(e) -> created ...). Membership of the
  // stripped stem decides: "deliver" is in the set, so delivered ->
  // deliver (stem kept); "creat" is not, but "create" is, so +e.
  var VERB_LEMMAS = {};
  ("make take create come give write place charge change update arrive receive " +
    "deliver track return refund cancel register pay buy order try work look use " +
    "purchase check find get set start stop book shop call talk ask need want like " +
    "show see move remove add change close open help select choose pick wear fit " +
    "send confirm approve decline process issue credit debit save login logout " +
    "sign join leave reach contact visit increase damage bill exceed crash respond recall remember promise").split(/\s+/).forEach(function (v) { VERB_LEMMAS[v] = true; });

  function undouble(s) {
    var n = s.length;
    if (n >= 2 && s.charAt(n - 1) === s.charAt(n - 2) && /[bcdfghjklmnpqrstvwxz]/.test(s.charAt(n - 1))) return s.slice(0, -1);
    return s;
  }
  function restoreVerb(base) {
    if (VERB_LEMMAS[base]) return base;                 // deliver(ed) -> deliver
    var u = undouble(base);
    if (u !== base) return u;                           // hopp(ing) -> hop, cancell(ed) -> cancel
    if (VERB_LEMMAS[base + "e"]) return base + "e";     // creat(ed) -> create, mak(ing) -> make
    return base;
  }

  function lemmatizeToken(token) {
    var w = String(token);
    if (LEMMA_MAP[w]) return LEMMA_MAP[w];
    if (!/^[a-z]+$/.test(w) || w.length <= 2) return w;

    if (w === "lying" || w === "dying" || w === "tying" || w === "vying") return stemPart(w, "ying") + "ie";
    if (ends(w, "ying") && w.length > 4) return restoreVerb(stemPart(w, "ing"));        // buying -> buy
    if (ends(w, "ied")) return stemPart(w, "ied") + "y";           // tried -> try
    if (ends(w, "ies") && w.length > 3) return stemPart(w, "ies") + "y"; // ponies -> pony
    if (ends(w, "ing") && w.length > 4) return restoreVerb(stemPart(w, "ing"));
    if (ends(w, "ed") && w.length > 3) return restoreVerb(stemPart(w, "ed"));
    if (/(s|x|z|ch|sh)es$/.test(w)) return w.slice(0, -2);        // boxes -> box, watches -> watch
    if (ends(w, "s") && !/(ss|us|is)$/.test(w)) return w.slice(0, -1); // orders -> order, shoes -> shoe
    return w;
  }

  /* ------------------------------------------------------------------ *
   * 4c. Controlled synonym normalization (Step 8)
   * ------------------------------------------------------------------ *
   * Equivalent e-commerce expressions are canonicalized to a single
   * vocabulary word, applied IDENTICALLY to patterns (index build) and
   * queries (search), so no patterns are added or changed. Three layers,
   * applied in pipeline() order:
   *  1. RAW_PHRASES on raw tokens (before stop-word removal, so phrases
   *     containing function words like "sign up" / "for later" work):
   *     multiword equivalents ("money back" -> refund, "give back" ->
   *     return) and fixed collocations ("delivery status" -> order
   *     status, "pay cash" -> cod).
   *  2. CONTEXT_SYNONYMS on lemmatized tokens: a word is rewritten only
   *     when the required context tokens are present in the same
   *     sentence (cost -> fee only with trial/try; confirm -> place only
   *     under negation), preserving real business distinctions
   *     (tracking vs charges vs returns vs refunds).
   *  3. TOKEN_SYNONYMS on lemmatized tokens: unambiguous single-word
   *     equivalents (parcel/package/shipment -> order, locate -> track,
   *     colour -> color, cost -> price outside trial context).
   * Negations are never removed by these rules; "not working/loading"
   * was already canonicalized to "error" during normalization.
   */
  var RAW_PHRASES = [
    { from: ["save", "it", "for", "later"], to: ["wishlist"] },
    { from: ["save", "for", "later"], to: ["wishlist"] },
    { from: ["charge", "extra", "for", "delivery"], to: ["delivery", "fee"] },
    { from: ["extra", "charge", "for", "delivery"], to: ["delivery", "fee"] },
    { from: ["available", "right", "now"], to: ["stock"] },
    { from: ["came", "broken"], to: ["received", "damaged"] },
    { from: ["arrived", "broken"], to: ["received", "damaged"] },
    { from: ["nothing", "came"], to: ["not", "received"] },
    { from: ["nothing", "arrived"], to: ["not", "received"] },
    { from: ["signing", "up"], to: ["signup"] },
    { from: ["log", "into"], to: ["login"] },
    { from: ["log", "in"], to: ["login"] },
    { from: ["sign", "in"], to: ["login"] },
    { from: ["sign", "up"], to: ["signup"] },
    { from: ["logout", "from", "app"], to: ["log", "out"] },
    { from: ["logout", "app"], to: ["log", "out"] },
    { from: ["money", "back"], to: ["refund"] },
    { from: ["give", "back"], to: ["return"] },
    { from: ["delivery", "status"], to: ["order", "status"] },
    { from: ["till", "when"], to: ["deadline"] },
    { from: ["until", "when"], to: ["deadline"] },
    { from: ["up", "to", "when"], to: ["deadline"] },
    { from: ["delivery", "cost"], to: ["delivery", "fee"] },
    { from: ["shipping", "cost"], to: ["delivery", "fee"] },
    { from: ["report", "a", "problem"], to: ["complaint"] },
    { from: ["report", "problem"], to: ["complaint"] },
    { from: ["email", "address"], to: ["email"] },
    { from: ["go", "through"], to: ["succeed"] },
    { from: ["pay", "cash"], to: ["cod"] },
    { from: ["any", "news"], to: ["update"] },
    { from: ["any", "update"], to: ["status"] },
    { from: ["price", "range"], to: ["price"] },
    { from: ["office", "hours"], to: ["hour"] },
    { from: ["pin", "code"], to: ["pincode"] },
    { from: ["was", "shipped"], to: ["dispatch"] },
    { from: ["has", "shipped"], to: ["dispatch"] },
    { from: ["been", "shipped"], to: ["dispatch"] },
    { from: ["is", "shipped"], to: ["dispatch"] },
    { from: ["postal", "code"], to: ["pincode"] },
    { from: ["zip", "code"], to: ["pincode"] },
    { from: ["too", "long"], to: ["late"] },
    // Step 13: timing/delay paraphrases
    { from: ["much", "longer", "than", "expected"], to: ["late"] },
    { from: ["much", "longer"], to: ["late"] },
    { from: ["take", "time", "to", "ship"], to: ["eta"] },
    { from: ["long", "take", "to", "ship"], to: ["eta"] },
    { from: ["how", "long", "take", "to", "ship"], to: ["eta"] },
    { from: ["long", "to", "ship"], to: ["eta"] },
    { from: ["long", "ship"], to: ["eta"] },
    // Step 12: paraphrase coverage for customer-facing failures
    { from: ["turned", "up"], to: ["received"] },
    { from: ["raise", "an", "issue"], to: ["complaint"] },
    { from: ["raise", "an", "problem"], to: ["complaint"] },
    { from: ["test", "clothes", "at", "home"], to: ["try", "at", "home"] },
    { from: ["money", "comes", "back"], to: ["refund"] },
    // Step 13: payment support / methods paraphrases
    { from: ["payment", "support"], to: ["payment", "option"] },
    { from: ["methods", "payment"], to: ["payment", "option"] },
    { from: ["payment", "methods"], to: ["payment", "option"] },
    { from: ["accept", "payment"], to: ["payment", "option"] },
    // Step 14: generalized e-commerce multi-word phrasings
    { from: ["pick", "up"], to: ["pickup"] },
    { from: ["picked", "up"], to: ["pickup"] },
    { from: ["sign", "out"], to: ["log", "out"] },
    { from: ["signed", "out"], to: ["log", "out"] },
    { from: ["locked", "out"], to: ["login", "failed"] },
    { from: ["two", "times"], to: ["twice"] },
    { from: ["2", "times"], to: ["twice"] },
    { from: ["two", "time"], to: ["twice"] },
    { from: ["last", "date"], to: ["deadline"] },
    { from: ["amount", "come", "back"], to: ["refund"] },
    { from: ["amount", "comes", "back"], to: ["refund"] },
    { from: ["money", "come", "back"], to: ["refund"] },
    { from: ["cash", "back"], to: ["refund"] },
    { from: ["return", "to", "sender"], to: ["missed", "delivery"] },
    { from: ["returned", "to", "sender"], to: ["missed", "delivery"] },
    { from: ["re", "deliver"], to: ["reschedule", "delivery"] },
    { from: ["re", "delivered"], to: ["reschedule", "delivery"] },
    { from: ["redelivered"], to: ["reschedule", "delivery"] },
    { from: ["redeliver"], to: ["reschedule", "delivery"] },
    { from: ["on", "its", "way"], to: ["in", "transit"] },
    { from: ["on", "it", "is", "way"], to: ["in", "transit"] },
    { from: ["on", "the", "way"], to: ["in", "transit"] },
    { from: ["live", "chat"], to: ["contact", "support"] },
    { from: ["transaction", "id"], to: ["payment", "status"] },
    // Step 16: SMS, WhatsApp & Hinglish/Marathi multi-word phrasings
    { from: ["mob", "no"], to: ["mobile", "number"] },
    { from: ["mobile", "no"], to: ["mobile", "number"] },
    { from: ["phone", "no"], to: ["phone", "number"] },
    { from: ["try", "n", "buy"], to: ["try", "and", "buy"] },
    { from: ["try", "nd", "buy"], to: ["try", "and", "buy"] },
    { from: ["paisa", "wapas"], to: ["refund"] },
    { from: ["paise", "wapas"], to: ["refund"] },
    { from: ["baat", "kare"], to: ["contact"] },
    { from: ["baat", "karni"], to: ["contact"] },
    { from: ["baat", "karna"], to: ["contact"] },
    { from: ["2", "tymes"], to: ["twice"] },
    { from: ["2", "times"], to: ["twice"] },
    { from: ["2", "time"], to: ["twice"] },
    { from: ["2", "bar"], to: ["twice"] },
    { from: ["two", "bar"], to: ["twice"] },
    { from: ["do", "bar"], to: ["twice"] },
    { from: ["kab", "tak"], to: ["when"] },
    { from: ["not", "successful"], to: ["failed"] },
    { from: ["not", "succeed"], to: ["failed"] },
    { from: ["not", "succeeded"], to: ["failed"] }
  ];

  // Single-token rules evaluated on RAW tokens (function words still
  // present): "reach" means arrival time only in a "when will it reach"
  // question; in "where has it reached" it asks location (tracking).
  var RAW_CONTEXT_SYNONYMS = [
    { from: "reached", to: "track", any: ["where"] },
    { from: "reach", to: "track", any: ["where"] },
    { from: "reaches", to: "track", any: ["where"] },
    { from: "reach", to: "arrive", any: ["when"] },
    { from: "reached", to: "arrive", any: ["when"] },
    { from: "reaches", to: "arrive", any: ["when"] },
    { from: "where", to: "track", any: ["order", "parcel", "package", "shipment", "ordr", "pakage"], none: ["are", "bookings", "history", "past", "previous", "earlier", "old", "refund", "return", "cancel"] },
    { from: "where", to: "status", any: ["trial", "triel"], none: ["how", "are", "bookings"] },
    { from: "kaha", to: "track", any: ["order", "parcel", "package", "trial"] },
    { from: "kuthe", to: "track", any: ["order", "parcel", "package", "trial"] },
    { from: "order", to: "place", any: ["kaise"], none: ["cancel", "track", "status", "late", "delay", "not", "nahi", "nhi", "return", "refund", "email", "mobile", "phone", "try", "trial", "book"] },
    { from: "kaise", to: "buy", all: ["order"], none: ["cancel", "track", "status", "late", "delay", "not", "nahi", "nhi", "return", "refund", "email", "mobile", "phone", "try", "trial", "book"] },
    { from: "kare", to: "buy", all: ["order"], none: ["cancel", "track", "status", "late", "delay", "not", "nahi", "nhi", "return", "refund", "email", "mobile", "phone", "try", "trial", "book"] },
    { from: "every", to: "universal", any: ["product", "try"] },
    { from: "all", to: "universal", any: ["product", "try"] },
    { from: "any", to: "universal", any: ["product", "try"] },
    { from: "eery", to: "universal", any: ["product", "try"] },
    { from: "long", to: "delay", any: ["refund"] },
    { from: "when", to: "arrive", any: ["refund"], none: ["where", "credit", "credited", "account", "upi", "bank", "method"] },
    { from: "long", to: "period", any: ["return", "returns"], none: ["refund", "trial"] },
    { from: "long", to: "duration", any: ["trial"], none: ["refund"] },
    { from: "down", to: "error", any: ["website", "app", "page", "site"] },
    { from: "delivered", to: "arrive", any: ["when", "will"], none: ["out", "courier"] },
    { from: "delivery", to: "arrive", any: ["when", "will"], none: ["out", "courier"] },
    { from: "help", to: "options", any: ["payment", "pay", "paymnt", "pyment"], none: ["fail", "failed", "stuck", "stuckkk", "pending", "error", "deduct", "deducted", "dedctd", "cut", "twice", "double"] }
  ];

  function applyRawContextSynonyms(tokens) {
    var present = {};
    tokens.forEach(function (t) { present[t] = true; });
    return tokens.map(function (t) {
      for (var i = 0; i < RAW_CONTEXT_SYNONYMS.length; i++) {
        var r = RAW_CONTEXT_SYNONYMS[i];
        if (r.from !== t) continue;
        if (r.all && !r.all.every(function (x) { return present[x]; })) continue;
        if (r.any && !r.any.some(function (x) { return present[x]; })) continue;
        if (r.none && r.none.some(function (x) { return present[x]; })) continue;
        return r.to;
      }
      return t;
    });
  }

  function applyRawPhrases(tokens) {
    var out = tokens.slice();
    RAW_PHRASES.forEach(function (rule) {
      var res = [], i = 0;
      while (i < out.length) {
        var hit = i + rule.from.length <= out.length;
        for (var j = 0; hit && j < rule.from.length; j++) if (out[i + j] !== rule.from[j]) hit = false;
        if (hit) { res = res.concat(rule.to); i += rule.from.length; }
        else { res.push(out[i]); i++; }
      }
      out = res;
    });
    return out;
  }

  // Context rules are evaluated against the pre-replacement token set.
  var CONTEXT_SYNONYMS = [
    { from: "cost", to: "fee", any: ["try"] },
    { from: "cost", to: "fee", any: ["trial"] },
    { from: "price", to: "fee", any: ["trial", "try"] },
    { from: "much", to: "fee", any: ["trial"] },
    { from: "return", to: "refund", any: ["refund"] },
    { from: "charge", to: "fee", all: ["delivery"] },
    { from: "charge", to: "fee", any: ["trial"] },
    { from: "charge", to: "deduct", all: ["order"], any: ["not", "no"] },
    { from: "swap", to: "change", any: ["trial"] },
    { from: "attempt", to: "try", any: ["trial"] },
    { from: "visit", to: "duration", any: ["trial"] },
    { from: "last", to: "duration", any: ["trial"] },
    { from: "money", to: "fee", any: ["trial"] },
    { from: "status", to: "status", any: ["trial"], keep: true },
    { from: "booking", to: "book", any: ["trial"], none: ["where", "my", "status", "history", "cancel", "fee"] },
    { from: "book", to: "status", all: ["trial", "status"] },
    { from: "select", to: "try", any: ["trial"] },
    { from: "create", to: "place", all: ["order"], any: ["not", "no"] },
    // Step 10: confirm->place only when negation immediately precedes
    // ("not confirmed" = not placed). Bag-level matching misfired on
    // "not cancelled, it is confirmed" where "not" binds "cancelled".
    { from: "confirm", to: "place", any: ["not", "no"], prevNegation: true },
    { from: "leave", to: "deduct", any: ["money"] },
    { from: "come", to: "place", all: ["order"], any: ["not", "no"], none: ["back"] },
    { from: "unable", to: "not", any: ["log", "login"] },
    { from: "account", to: "login", any: ["login"], none: ["fail", "failed", "error", "invalid", "not", "unable", "locked"] },
    { from: "amount", to: "total", any: ["payment", "total", "bill", "mrp", "checkout"] },
    { from: "eligible", to: "available", any: ["trial", "try"] },
    { from: "eligibility", to: "available", any: ["trial", "try"] },
    { from: "every", to: "any", any: ["product", "try"] },
    { from: "all", to: "any", any: ["product", "try"] },
    { from: "any", to: "any", any: ["product", "try"], keep: true },
    { from: "drop", to: "cancel", any: ["trial"] },
    { from: "appointment", to: "book", any: ["trial"] },
    { from: "arrange", to: "book", any: ["trial"] },
    { from: "stop", to: "cancel", any: ["order"] },
    { from: "open", to: "register", any: ["account", "profile"], none: ["not", "no", "never", "nahi", "nhi", "error", "fail", "unable"] },
    { from: "arrive", to: "late", any: ["late"] },
    { from: "arrive", to: "delivery", any: ["cod"] },
    { from: "available", to: "stock", any: ["size"] },
    { from: "stock", to: "stock", any: ["size"], keep: true },
    { from: "available", to: "available", any: ["trial"], keep: true },
    { from: "wash", to: "wash", any: ["silk", "cotton", "fabric", "material"], keep: true },
    { from: "dispatch", to: "ship", any: ["mean", "meaning"] },
    { from: "shipping", to: "ship", any: ["mean", "meaning"] },
    { from: "dispatch", to: "dispatch", any: ["order"], none: ["cancel", "stop", "mean", "meaning"], keep: true },
    { from: "order", to: "status", any: ["dispatch", "ship"], none: ["cancel", "stop", "mean", "meaning", "address", "fee", "charge", "express", "fast", "city", "pincode", "return", "refund", "late", "delay", "arrive", "long", "longer", "eta", "time", "take", "not", "no", "nahi", "nhi"] },
    { from: "delivery", to: "arrive", any: ["not", "no"], prevNegation: true },
    { from: "delivery", to: "ship", any: ["express", "fast", "urgent"] },
    { from: "wash", to: "care", any: ["silk", "cotton", "fabric", "material"] },
    { from: "care", to: "care", any: ["wash", "clean", "fabric", "material"], keep: true },
    { from: "refund", to: "refund", any: ["trial"], keep: true },
    { from: "fee", to: "back", all: ["trial", "refund"] },
    { from: "fee", to: "fee", any: ["try", "trial"], keep: true },
    { from: "home", to: "fee", any: ["fee", "cost", "price"] },
    { from: "home", to: "trial", all: ["try"], any: ["5", "five", "many", "count", "maximum"] },
    { from: "home", to: "trial", all: ["try"], any: ["saree", "kurta", "shirt", "shoe", "dress", "jean", "top", "jacket", "skirt", "sweater", "lehenga", "gown", "short", "pant", "tshirt"] },
    { from: "item", to: "exchange", any: ["replacement", "exchange"] },
    { from: "update", to: "status", any: ["order"] },
    { from: "report", to: "complaint", any: ["problem", "purchase", "order"] },
    { from: "problem", to: "complaint", any: ["report", "purchase", "order"] },
    { from: "ai", to: "human", any: ["human", "real", "person"] },
    { from: "bot", to: "human", any: ["human", "real", "person"] },
    { from: "robot", to: "human", any: ["human", "real", "person"] },
    { from: "app", to: "out", any: ["log", "sign"], none: ["logout"] },
    { from: "purchase", to: "service", any: ["complaint", "report", "problem"] },
    { from: "deduct", to: "charge", any: ["twice", "duplicate"] },
    { from: "debit", to: "charge", any: ["twice", "duplicate"] },
    { from: "amount", to: "payment", any: ["twice", "duplicate"] },
    { from: "purchase", to: "buy", any: ["trial", "try"] },
    { from: "purchase", to: "order", any: ["status", "update"] },
    { from: "care", to: "support", any: ["timing", "hour"] },
    { from: "unresponsive", to: "error", any: ["app"] },
    { from: "app", to: "website", any: ["unresponsive", "error"] },
    { from: "take", to: "arrive", any: ["refund"] },
    { from: "courier", to: "order", any: ["arrive"] },
    { from: "know", to: "choose", any: ["size"] },
    // Step 13: intent overlap - "different size" is stock/availability, not "different product" (returns_wrong).
    { from: "different", to: "stock", all: ["product", "size"] },
    { from: "come", to: "otp", any: ["otp"] },
    { from: "coming", to: "otp", any: ["otp"] },
    // Step 13: timing/delay phrases - "take much longer" / "take to ship" indicate duration/ETA
    { from: "take", to: "eta", any: ["long", "longer", "time", "ship"] },
    // Step 12: paraphrase coverage for customer-facing failures
    { from: "issue", to: "complaint", any: ["raise", "report"] },
    { from: "test", to: "try", any: ["clothe", "clothes", "product", "shoes"] },
    { from: "sign", to: "login", any: ["in", "into"] },
    { from: "money", to: "refund", any: ["come", "back"] },
    { from: "package", to: "order", any: ["still"] },
    { from: "sign", to: "login", all: ["account"] },
    { from: "cannot", to: "not", any: ["login"] },
    { from: "help", to: "options", any: ["payment", "pay"] },
    // Step 13 fix: "online" indicates payment only in payment/safety context, not order status
    { from: "online", to: "payment", any: ["pay", "safe", "security", "method", "methods"], none: ["order", "status"] },
    // Step 14: generalized e-commerce context synonyms
    { from: "transit", to: "status", any: ["refund"] },
    { from: "way", to: "status", any: ["refund"] },
    { from: "account", to: "code", any: ["verification"], none: ["login", "delete", "edit", "profile"] },
    { from: "file", to: "raise", any: ["complaint", "grievance", "report"] },
    { from: "schedule", to: "return", any: ["pickup", "return"] },
    { from: "initiate", to: "item", any: ["return"], none: ["trial"] },
    { from: "period", to: "duration", any: ["trial"] },
    { from: "extend", to: "duration", any: ["trial"] },
    { from: "due", to: "status", any: ["trial", "order"] },
    { from: "larger", to: "exchange", any: ["size"] },
    { from: "accept", to: "option", any: ["payment", "upi", "card", "wallet", "bank", "cod"] },
    { from: "wear", to: "used", any: ["return"] },
    { from: "opened", to: "used", any: ["return"] },
    { from: "open", to: "used", any: ["return"] },
    { from: "app", to: "website", any: ["crash", "freeze", "hang", "bug", "glitch", "down", "unresponsive", "error", "slow"] },
    { from: "site", to: "website", any: ["crash", "freeze", "hang", "bug", "glitch", "down", "unresponsive", "error", "slow"] },
    { from: "crash", to: "error", any: ["website", "app", "page", "button", "startup"] },
    { from: "freeze", to: "error", any: ["website", "app", "page", "button", "startup"] },
    // Step 16: Hinglish/Marathi, negation & damaged-garment context rules
    { from: "stuck", to: "pend", any: ["payment"] },
    { from: "chota", to: "wrong", any: ["size", "exchange", "return"] },
    { from: "chhota", to: "wrong", any: ["size", "exchange", "return"] },
    { from: "lahan", to: "wrong", any: ["size", "exchange", "return"] },
    { from: "succeed", to: "fail", any: ["not", "no", "never", "nahi", "nhi"] },
    { from: "ayega", to: "arrive", any: ["refund"] },
    { from: "kab", to: "refund", any: ["refund"] },
    { from: "aaya", to: "delay", any: ["pickup"] },
    { from: "aya", to: "delay", any: ["pickup"] },
    { from: "milega", to: "back", any: ["trial"] },
    { from: "long", to: "delay", any: ["refund", "money"] },
    { from: "back", to: "arrive", any: ["refund", "money"], all: ["long"], none: ["trial", "view", "image"] },
    { from: "nahi", to: "not", all: ["account", "open"] },
    // Step 17: generalized trial quantity, bank deduction, cloth return, and Hindi/Marathi rules
    { from: "5", to: "five", any: ["try", "trial", "item", "product"] },
    { from: "le", to: "try", any: ["try", "trial", "many", "item"] },
    { from: "go", to: "deduct", any: ["money", "paise"], all: ["bank"] },
    { from: "cloth", to: "item", any: ["return", "exchange", "damage"] },
    { from: "follow", to: "track", any: ["order", "parcel", "package", "shipment", "delivery", "status"] },
    { from: "phone", to: "mobile", any: ["change", "update", "edit", "account", "profile"] },
    { from: "recall", to: "forgot", any: ["not", "unable", "cant", "cannot", "password"] },
    { from: "remember", to: "forgot", any: ["not", "unable", "cant", "cannot", "password"] },
    { from: "bill", to: "charge", any: ["card", "twice", "double", "duplicate", "extra", "money", "payment"] },
    { from: "bill", to: "invoice", any: ["invoice", "order", "tax", "send", "download", "receipt", "recent"] },
    { from: "gheta", to: "try", any: ["try", "trial", "many", "clothes"] },
    { from: "milega", to: "arrive", any: ["order", "parcel", "delivery"], none: ["trial", "refund"] },
    { from: "bar", to: "twice", any: ["2", "two", "paise", "money", "deduct", "charge", "cut"] },
    { from: "jhala", to: "place", any: ["order"] },
    { from: "zala", to: "place", any: ["order"] },
    { from: "takaycha", to: "item", any: ["return"] },
    { from: "baat", to: "speak", any: ["agent", "person", "support", "care", "human"] }
  ];
  ["saree", "kurta", "shirt", "shoe", "dress", "jean", "top", "jacket", "skirt", "sweater", "lehenga", "gown", "short", "pant", "tshirt"].forEach(function (g) {
    CONTEXT_SYNONYMS.push({
      from: g,
      to: "item",
      any: ["damage", "broken", "defective", "torn", "stained"],
      none: ["buy", "shop", "under", "below", "cheap", "budget", "color", "colour", "size"]
    });
  });
  ["saree", "kurta", "shirt", "shoe", "dress", "jean", "top", "jacket", "skirt", "sweater", "lehenga", "gown", "short", "pant", "tshirt"].forEach(function (g) {
    CONTEXT_SYNONYMS.push({
      from: g,
      to: "product",
      any: ["try", "trial", "different", "wrong", "damage"],
      none: ["buy", "shop", "under", "below", "cheap", "budget", "color", "colour", "black", "white", "red", "blue", "green", "pink", "size"]
    });
  });
  var RAW_CONTEXT_FROM = {};
  RAW_CONTEXT_SYNONYMS.forEach(function (r) { RAW_CONTEXT_FROM[r.from] = true; });
  var CONTEXT_FROM = {};
  CONTEXT_SYNONYMS.forEach(function (r) { CONTEXT_FROM[r.from] = true; });

  function applyContextSynonyms(tokens) {
    var present = {};
    tokens.forEach(function (t) { present[t] = true; });
    return tokens.map(function (t, idx) {
      for (var i = 0; i < CONTEXT_SYNONYMS.length; i++) {
        var r = CONTEXT_SYNONYMS[i];
        if (r.from !== t) continue;
        if (r.all && !r.all.every(function (x) { return present[x]; })) continue;
        if (r.any && !r.any.some(function (x) { return present[x]; })) continue;
        if (r.none && r.none.some(function (x) { return present[x]; })) continue;
        if (r.prevNegation) {
          var prev = idx > 0 ? tokens[idx - 1] : "";
          if (!NEGATIONS[prev]) continue;
        }
        return r.to;
      }
      return t;
    });
  }

  var TOKEN_SYNONYMS = {
    parcel: "order", package: "order", shipment: "order", consignment: "order",
    locate: "track",
    colour: "color",
    deposit: "credit",
    affordable: "cheap",
    old: "past",
    outfit: "dress",
    two: "twice", double: "twice",
    news: "update",
    successfully: "succeed", successful: "succeed",
    grievance: "complaint",
    partner: "courier",
    visible: "show",
    deliver: "delivery",
    way: "option",
    schedule: "book",
    office: "working",
    unwanted: "reject",
    purchase: "order", purchas: "order",
    cost: "price",
    rupee: "rs",
    // Step 10 additions (each verified absent-or-harmonised in KB patterns):
    secure: "security",
    safe: "security",
    area: "location",
    agent: "person",
    rating: "review",
    find: "choose",
    complain: "complaint",
    trace: "track",
    clean: "wash",
    buyer: "customer",
    picture: "photo",
    arrival: "delivery",
    decline: "fail",
    confirmation: "place",
    repeatedly: "twice",
    protect: "security",
    broken: "damaged",
    poor: "bad",
    representative: "person",
    store: "add",
    footwear: "shoe",
    budget: "cheap",
    // Step 13: OOV protection for common words (prevent spelling correction
    // from misreading legitimate terms like "file"->"five" or "online").
    // Identity mappings keep the token but mark it as known to the speller.
    file: "file",
    online: "online",
    longer: "longer",
    expected: "expected",
    methods: "option",
    method: "option",
    take: "take",
    collection: "collection",
    mrp: "price",
    come: "arrive",
    debit: "deduct",
    timing: "hour",
    bot: "ai",
    robot: "bot",
    virtual: "ai",
    assistant: "zoshie",
    window: "period",
    replacement: "exchange",
    report: "complaint",
    carge: "charge",
    dlivery: "delivery",
    way: "option",
    ways: "way",
    options: "option",
    man: "men",
    woman: "women",
    swap: "exchange",
    verify: "verification",
    settings: "profile",
    harass: "scam",
    abuse: "scam",
    fraudulent: "fraud",
    cheated: "fraud",
    // Step 16: Hinglish & Marathi-English reusable domain vocabulary + OOV protection
    kapde: "clothes",
    kapda: "clothes",
    ghar: "home",
    paisa: "paise",
    wapas: "back",
    sasti: "cheap",
    sasta: "cheap",
    swasta: "cheap",
    ladkiyo: "women",
    ladkiyon: "women",
    mahila: "women",
    muli: "women",
    ladko: "men",
    kt: "kat",
    gya: "gaye",
    gele: "kat",
    kitne: "many",
    kiti: "many",
    aya: "aaya",
    ala: "aaya",
    aala: "aaya",
    aayega: "ayega",
    milala: "receive",
    majha: "mera",
    blu: "blue",
    blue: "blue",
    prime: "prime",
    kaha: "where",
    kuthe: "where",
    yenar: "ayega",
    karaycha: "kare",
    reach: "arrive",
    agency: "courier",
    exceed: "delay",
    promised: "expected",
    ghari: "home",
    dakhva: "show",
    dakhwa: "show",
    galat: "wrong",
    visarlo: "forgot",
    visarli: "forgot",
    bhul: "forgot",
    bolu: "speak",
    bolaycha: "speak",
    kasa: "how",
    kashi: "how",
    purana: "past",
    purane: "past",
    pichle: "past",
    banket: "bank",
    bankatun: "bank",
    khate: "bank",
    tri: "try",
    chalel: "accept",
    konashi: "person"
  };

  function applyTokenSynonyms(tokens) {
    return tokens.map(function (t) { return TOKEN_SYNONYMS[t] || t; });
  }

  /* ------------------------------------------------------------------ *
   * Pipeline: normalize -> tokenize -> raw phrases -> stop-words ->
   * morph (stem/lemma) -> context synonyms -> token synonyms
   * Step 9: the length filter now preserves single-letter clothing
   * sizes (s/m/l) and numeric sizes/prices, which carry real intent
   * information ("is size M available", "under 500"). The optional
   * `trace` array (used by preprocess) records every stage output.
   * Step 11: amount phrases ("under 800", "within a budget of 1000
   * rupees", "below one thousand rupees") collapse to the canonical
   * budget token "cheap" so any amount matches the budget patterns;
   * a 6-digit PIN in a delivery context collapses to "pincode".
   * Spelling correction now runs on surface tokens (before morphology
   * and synonym mapping) against the patterns' surface vocabulary,
   * with neighbouring-token context breaking edit-distance ties;
   * correcting after lemmatization/synonyms lost forms such as
   * "locate" (->track), "charged" and "rating" (->review).
   * ------------------------------------------------------------------ */
  var SIZE_TOKENS = { s: true, m: true, l: true, xl: true, xxl: true, xxxl: true, xxs: true, xs: true };
  function keepToken(t) { return t.length >= 2 || /[0-9]/.test(t) || SIZE_TOKENS[t] === true; }
  var NUMBER_WORDS = { one: true, two: true, three: true, four: true, five: true, six: true, seven: true, eight: true, nine: true, ten: true };
  var AMOUNT_CURRENCY = { rs: true, rupees: true, rupee: true, inr: true };
  var AMOUNT_FILLERS = { my: true, a: true, an: true, of: true, budget: true, rs: true, rupees: true, rupee: true, inr: true };
  var PIN_CONTEXT = { pin: true, pincode: true, deliver: true, delivery: true, to: true, in: true, at: true, area: true, location: true, zip: true, postal: true, code: true };
  function isAmountToken(t) { return /^\d[\d,]*$/.test(t) || NUMBER_WORDS[t] === true; }
  function applyAmountPhrases(tokens) {
    var out = [], i = 0;
    var hasBudgetToken = tokens.some(function (t) { return t === "cheap" || t === "affordable" || t === "budget"; });
    while (i < tokens.length) {
      var markerLen = 0;
      if (tokens[i] === "under" || tokens[i] === "below" || tokens[i] === "within") markerLen = 1;
      else if (tokens[i] === "less" && tokens[i + 1] === "than") markerLen = 2;
      else if (tokens[i] === "up" && tokens[i + 1] === "to") markerLen = 2;
      if (markerLen) {
        var j = i + markerLen, skipped = 0;
        while (j < tokens.length && AMOUNT_FILLERS[tokens[j]] && skipped < 4) { j++; skipped++; }
        if (j < tokens.length && isAmountToken(tokens[j])) {
          j++;
          if (j < tokens.length && (tokens[j] === "hundred" || tokens[j] === "thousand")) j++;
          if (j < tokens.length && AMOUNT_CURRENCY[tokens[j]]) j++;
          if (!hasBudgetToken) out.push("cheap");
          i = j;
          continue;
        }
      }
      if (/^[1-9]\d{5}$/.test(tokens[i])) {
        var prev = i > 0 ? tokens[i - 1] : "", next = i + 1 < tokens.length ? tokens[i + 1] : "";
        if (PIN_CONTEXT[prev] || PIN_CONTEXT[next]) { out.push("pincode"); i++; continue; }
      }
      out.push(tokens[i]);
      i++;
    }
    return out;
  }
  function applySaveLaterPhrases(tokens) {
    var out = tokens.slice();
    for (var i = 0; i < out.length; i++) {
      if (out[i] !== "save") continue;
      for (var j = i + 1; j < out.length && j <= i + 4; j++) {
        if (out[j] === "later") {
          out.splice(i, j - i + 1, "wishlist");
          break;
        }
      }
    }
    return out;
  }
  function rawStageTokens(tokens) {
    return applySaveLaterPhrases(applyRawContextSynonyms(applyRawPhrases(tokens)));
  }
  // Step 16: post-spell pass catches functionality negations ("nt wrkng" -> "not working")
  // and negated success ("NOT sucessful" -> "not successful") AFTER abbreviation &
  // consonant-skeleton spelling correction have restored surface words.
  function postSpellRawTokens(tokens) {
    var out = [];
    for (var i = 0; i < tokens.length; i++) {
      var cur = tokens[i], nxt = i + 1 < tokens.length ? tokens[i + 1] : "";
      if ((cur === "not" || cur === "nahi") && (nxt === "working" || nxt === "loading" || nxt === "opening" || nxt === "open" || nxt === "responding")) {
        out.push("unresponsive"); i++; continue;
      }
      if ((cur === "working" || cur === "loading" || cur === "opening" || cur === "open" || cur === "responding") && (nxt === "not" || nxt === "nahi")) {
        out.push("unresponsive"); i++; continue;
      }
      if (cur === "not" && (nxt === "successful" || nxt === "succeed" || nxt === "succeeded")) {
        out.push("failed"); i++; continue;
      }
      out.push(cur);
    }
    return out;
  }
  function finishPipeline(tokens, morph, features, trace) {
    function snap(name, toks) { if (trace) trace.push({ stage: name, output: toks.join(" ") }); }
    tokens = applyAmountPhrases(tokens);
    snap("amount_phrase_normalization", tokens);
    tokens = removeStopwords(tokens);
    snap("stopword_removal", tokens);
    tokens = tokens.filter(keepToken);
    snap("length_filter_size_currency_preserved", tokens);
    if (morph === "stem") tokens = tokens.map(porterStem);
    else if (morph === "lemma") tokens = tokens.map(lemmatizeToken);
    snap(morph === "stem" ? "stemming" : morph === "lemma" ? "lemmatization" : "morphology", tokens);
    tokens = applyContextSynonyms(tokens);
    snap("synonym_normalization_context", tokens);
    tokens = applyTokenSynonyms(tokens);
    snap("synonym_normalization_token", tokens);
    if (features === "bigram") {
      var base = tokens.slice();
      for (var i = 0; i + 1 < base.length; i++) tokens.push(base[i] + "_" + base[i + 1]);
      snap("bigram_features", tokens);
    }
    return tokens;
  }
  function pipeline(text, morph, features, trace) {
    function snap(name, tokens) { if (trace) trace.push({ stage: name, output: tokens.join(" ") }); }
    var tokens = tokenize(text);
    snap("word_tokenization", tokens);
    tokens = rawStageTokens(tokens);
    snap("synonym_normalization_raw", tokens);
    return finishPipeline(tokens, morph, features, trace);
  }
  function consonantSkeleton(w) {
    return String(w).replace(/[aeiou]/g, "").replace(/(.)\1+/g, "$1");
  }
  function isSubsequence(sub, full) {
    var i = 0;
    for (var j = 0; i < sub.length && j < full.length; j++) {
      if (sub.charAt(i) === full.charAt(j)) i++;
    }
    return i === sub.length;
  }

  function correctSurfaceTokens(tokens, index, corrections) {
    if (!index || !index.surfaceVocabList || !index.surfaceDf) return tokens.slice();
    function finalForm(token) {
      var f = finishPipeline([token], index.morph, "unigram", null);
      return f.length ? f[0] : null;
    }
    var out = tokens.slice();
    for (var i = 0; i < out.length; i++) {
      var t = out[i];
      if (STOPWORDS[t] || NEGATIONS[t] || TOKEN_SYNONYMS[t] || CONTEXT_FROM[t] || RAW_CONTEXT_FROM[t] || index.surfaceDf[t] || t.length < 3 || !/^[a-z]+$/.test(t)) continue;
      if (LEMMA_MAP[t] || VERB_LEMMAS[t]) continue;
      var selfFinal = finalForm(t);
      if (selfFinal && index.df && index.df[selfFinal]) continue;
      var cands = [], bestDist = 99;
      var usedSkeleton = false;
      if (t.length >= 4 && index.skeletonMap) {
        var sk = consonantSkeleton(t);
        if (sk.length >= 3 && index.skeletonMap[sk]) {
          var skList = index.skeletonMap[sk];
          for (var si = 0; si < skList.length; si++) {
            var sc = skList[si];
            if (sc.charAt(0) === t.charAt(0) && isSubsequence(t, sc)) cands.push(sc);
          }
          if (cands.length) usedSkeleton = true;
        }
      }
      var maxDist = t.length >= 8 ? 2 : 1;
      if (!cands.length) {
        for (var v = 0; v < index.surfaceVocabList.length; v++) {
          var cand = index.surfaceVocabList[v];
          if (STOPWORDS[cand] && !(cand === "under" || cand === "below" || cand === "within" || cand === "less" || cand === "than" || cand === "up")) continue;
          if (Math.abs(cand.length - t.length) > maxDist) continue;
          if (t.length === 3 && cand.charAt(0) !== t.charAt(0)) continue;
          var d = editDistance(t, cand);
          if (d < bestDist) { bestDist = d; cands = [cand]; }
          else if (d === bestDist && cand !== cands[0]) cands.push(cand);
        }
        if (!cands.length || bestDist > maxDist) continue;
      }
      var chosen = null;
      var bestScore = -1, bestFinalScore = -1;
      if (!chosen && index.surfaceBigrams) {
        var prev = i > 0 ? out[i - 1] : null;
        var next = i + 1 < tokens.length ? tokens[i + 1] : null;
        for (var c = 0; c < cands.length; c++) {
          var score = 0;
          if (prev && index.surfaceBigrams[prev + "\u0001" + cands[c]]) score += 2;
          if (next && index.surfaceBigrams[cands[c] + "\u0001" + next]) score += 2;
          if (score > bestScore) { bestScore = score; chosen = cands[c]; }
          else if (score === bestScore) chosen = null;
        }
        if (bestScore <= 0) chosen = null;
      }
      if (!chosen && index.finalBigrams) {
        var prevFinal = null, nextFinal = null, k;
        for (k = i - 1; k >= 0 && k >= i - 3 && !prevFinal; k--) prevFinal = finalForm(out[k]);
        for (k = i + 1; k < tokens.length && k <= i + 3 && !nextFinal; k++) nextFinal = finalForm(tokens[k]);
        for (var c2 = 0; c2 < cands.length; c2++) {
          var candFinal = finalForm(cands[c2]);
          if (!candFinal) continue;
          var fscore = 0;
          if (prevFinal && index.finalBigrams[prevFinal + "\u0001" + candFinal]) fscore += 2;
          if (nextFinal && index.finalBigrams[candFinal + "\u0001" + nextFinal]) fscore += 2;
          if (fscore > bestFinalScore) { bestFinalScore = fscore; chosen = cands[c2]; }
          else if (fscore === bestFinalScore) chosen = null;
        }
        if (bestFinalScore <= 0) chosen = null;
      }
      if (!chosen && cands.length > 1) {
        chosen = cands.reduce(function (a, b) { return b.length > a.length ? b : a; });
      } else if (!chosen && cands.length === 1) {
        chosen = cands[0];
      }
      // Step 17 context guard: avoid same-length 1-char substitution of valid-looking
      // OOS words (e.g., "match"->"watch", "prime"->"price") when there is no bigram
      // support and all other non-stopword context tokens are also OOV.
      if (chosen && chosen !== t && !usedSkeleton && bestDist === 1 && chosen.length === t.length && bestScore <= 0 && bestFinalScore <= 0 && /[aeiou]/.test(t)) {
        var otherContent = 0, otherKnown = 0;
        for (var oi = 0; oi < out.length; oi++) {
          if (oi === i) continue;
          var ot = out[oi];
          if (STOPWORDS[ot] || NEGATIONS[ot]) continue;
          otherContent++;
          if (index.surfaceDf[ot] || TOKEN_SYNONYMS[ot] || CONTEXT_FROM[ot]) otherKnown++;
        }
        if (otherContent >= 1 && otherKnown === 0) chosen = null;
      }
      if (chosen && chosen !== t) {
        out[i] = chosen;
        if (corrections) corrections.push({ from: t, to: chosen });
      }
    }
    return out;
  }

  /* Modular Step 9 preprocessing API: runs the full pipeline and returns
   * every stage output (for the demonstration trace and unit tests).
   * `morph` defaults to "lemma" (the production choice). Spelling
   * correction needs the index vocabulary, so it is applied here only
   * when an index built with spellCorrect:true is passed as 3rd arg;
   * in production that stage lives in searchIndex on surface tokens.
   * Returns { sentences, tokens, stages:[{stage, output}] }. */
  function preprocess(text, morph, index) {
    var early = earlyNormalize(text);
    var stages = early.stages.slice();
    var tokens;
    if (index && index.spellCorrect && index.surfaceVocabList) {
      function snap(name, toks) { stages.push({ stage: name, output: toks.join(" ") }); }
      tokens = tokenize(text);
      snap("word_tokenization", tokens);
      tokens = rawStageTokens(tokens);
      snap("synonym_normalization_raw", tokens);
      tokens = correctSurfaceTokens(tokens, index, null);
      snap("spelling_correction", tokens);
      tokens = postSpellRawTokens(tokens);
      tokens = finishPipeline(tokens, morph || "lemma", "unigram", stages);
    } else {
      tokens = pipeline(text, morph || "lemma", "unigram", stages);
    }
    return { sentences: early.sentences, tokens: tokens, stages: stages };
  }

  /* ------------------------------------------------------------------ *
   * 5/6. Bag of Words, TF-IDF and cosine similarity
   * ------------------------------------------------------------------ *
   * Each knowledge pattern is one "document". An intent may have many
   * documents; its score for a query is the best document score.
   *   BoW  : weight = term count in the document
   *   TF-IDF: weight = (1 + ln(count)) * (ln((N+1)/(df+1)) + 1),
   *           where df = number of documents containing the term.
   * All vectors are L2-normalized, so cosine = plain dot product.
   */
  /* ------------------------------------------------------------------ *
   * Controlled spelling correction (edit distance to vocabulary)
   * ------------------------------------------------------------------ *
   * Applied to out-of-vocabulary query tokens only: a token is replaced
   * by the unique closest vocabulary term when the edit distance is
   * small (<=1 for length >= 3, <=2 for length >= 8). Ambiguous or
   * distant tokens are left untouched (and dilute the query norm).
   * "trak" -> "track", "ordr" -> "order", "jeeans" -> "jean".
   */
  function editDistance(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 99;
    var rows = [], i, j;
    for (i = 0; i <= a.length; i++) {
      rows[i] = [];
      for (j = 0; j <= b.length; j++) {
        if (i === 0) rows[i][j] = j;
        else if (j === 0) rows[i][j] = i;
        else {
          var cost = a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1;
          var value = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + cost);
          if (i > 1 && j > 1 && a.charAt(i - 1) === b.charAt(j - 2) && a.charAt(i - 2) === b.charAt(j - 1)) {
            value = Math.min(value, rows[i - 2][j - 2] + 1);
          }
          rows[i][j] = value;
        }
      }
    }
    return rows[a.length][b.length];
  }

  function correctToken(token, vocabList, df) {
    if (df[token] || token.length < 3 || !/^[a-z]+$/.test(token)) return null;
    var maxDist = token.length >= 8 ? 2 : 1;
    var best = null, bestDist = 99, tied = false;
    for (var i = 0; i < vocabList.length; i++) {
      var cand = vocabList[i];
      if (Math.abs(cand.length - token.length) > maxDist) continue;
      if (token.length === 3 && cand.charAt(0) !== token.charAt(0)) continue;
      var d = editDistance(token, cand);
      if (d < bestDist) { bestDist = d; best = cand; tied = false; }
      else if (d === bestDist && cand !== best) tied = true;
    }
    return (!tied && best && bestDist <= maxDist) ? best : null;
  }

  function buildIndex(intents, options) {
    options = options || {};
    var representation = options.representation === "bow" ? "bow" : "tfidf";
    var morph = options.morph || "stem";
    var features = options.features === "bigram" ? "bigram" : "unigram";
    var docs = [], df = {}, vocab = {};
    var surfaceDf = {}, surfaceBigrams = {}, finalBigrams = {};

    (intents || []).forEach(function (intent) {
      (intent.keywords || []).forEach(function (pattern) {
        var surface = rawStageTokens(tokenize(pattern));
        var tokens = finishPipeline(surface, morph, features, null);
        var counts = {};
        tokens.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; vocab[t] = true; });
        docs.push({ intentId: intent.id, pattern: pattern, counts: counts, tokens: tokens });
        Object.keys(counts).forEach(function (t) { df[t] = (df[t] || 0) + 1; });
        var seenSurface = {};
        surface.forEach(function (t) { seenSurface[t] = true; });
        Object.keys(seenSurface).forEach(function (t) { surfaceDf[t] = (surfaceDf[t] || 0) + 1; });
        for (var bi = 0; bi + 1 < surface.length; bi++) surfaceBigrams[surface[bi] + "\u0001" + surface[bi + 1]] = true;
        var finalBase = finishPipeline(surface, morph, "unigram", null);
        for (var fi = 0; fi + 1 < finalBase.length; fi++) finalBigrams[finalBase[fi] + "\u0001" + finalBase[fi + 1]] = true;
      });
    });
    var TYPO_SYNONYM_KEYS = {
      carge: true, dlivery: true, rport: true, rbot: true, purchas: true,
      sasti: true, sasta: true, swasta: true, ladkiyo: true, ladkiyon: true,
      mahila: true, muli: true, ladko: true, kapde: true, kapda: true,
      ghar: true, paisa: true, wapas: true, kt: true, gya: true, gele: true,
      kitne: true, kiti: true, aya: true, ala: true, aala: true, aayega: true,
      milala: true, majha: true, kuthe: true, yenar: true, karaycha: true,
      blu: true, ghari: true, dakhva: true, dakhwa: true, galat: true,
      visarlo: true, visarli: true, bhul: true, bolu: true, bolaycha: true,
      kasa: true, kashi: true, purana: true, purane: true, pichle: true,
      banket: true, bankatun: true, khate: true, tri: true, chalel: true,
      konashi: true
    };
    Object.keys(TOKEN_SYNONYMS).forEach(function (t) {
      if (!TYPO_SYNONYM_KEYS[t] && !surfaceDf[t]) surfaceDf[t] = 0;
    });
    var skeletonMap = {};
    Object.keys(surfaceDf).forEach(function (t) {
      if (STOPWORDS[t] || TYPO_SYNONYM_KEYS[t] || t.length < 4 || !/^[a-z]+$/.test(t)) return;
      var sk = consonantSkeleton(t);
      if (sk.length < 3) return;
      if (!skeletonMap[sk]) skeletonMap[sk] = [];
      skeletonMap[sk].push(t);
    });

    var N = docs.length;
    function idf(term) { return Math.log((N + 1) / ((df[term] || 0) + 1)) + 1; }
    function vectorize(counts) {
      var vec = {}, norm = 0;
      Object.keys(counts).forEach(function (term) {
        var tf = representation === "bow" ? counts[term] : 1 + Math.log(counts[term]);
        var weight = representation === "bow" ? tf : tf * idf(term);
        vec[term] = weight; norm += weight * weight;
      });
      norm = Math.sqrt(norm) || 1;
      Object.keys(vec).forEach(function (term) { vec[term] /= norm; });
      return vec;
    }
    docs.forEach(function (d) { d.vector = vectorize(d.counts); });

    // Rocchio-style intent centroids: the (normalized) mean vector of an
    // intent's pattern vectors. A paraphrase that borrows words from
    // several patterns of the same intent scores well against the centroid
    // even when no single pattern matches it closely.
    var centroids = {};
    docs.forEach(function (d) {
      var c = centroids[d.intentId] || (centroids[d.intentId] = {});
      Object.keys(d.vector).forEach(function (term) { c[term] = (c[term] || 0) + d.vector[term]; });
    });
    Object.keys(centroids).forEach(function (id) {
      var c = centroids[id], norm = 0;
      Object.keys(c).forEach(function (term) { norm += c[term] * c[term]; });
      norm = Math.sqrt(norm) || 1;
      Object.keys(c).forEach(function (term) { c[term] /= norm; });
    });

    return {
      representation: representation, morph: morph, features: features,
      scoreMode: options.scoreMode === "centroid" || options.scoreMode === "max" ? options.scoreMode : "pattern",
      spellCorrect: options.spellCorrect === true,
      vocabList: Object.keys(vocab),
      surfaceVocabList: Object.keys(surfaceDf),
      surfaceDf: surfaceDf,
      skeletonMap: skeletonMap,
      surfaceBigrams: surfaceBigrams,
      finalBigrams: finalBigrams,
      oovDilution: options.oovDilution !== false,
      docCount: N, vocabSize: Object.keys(vocab).length,
      docs: docs, df: df, centroids: centroids,
      search: function (query) { return searchIndex(this, query); }
    };
  }

  function searchIndex(index, query) {
    var surface = rawStageTokens(tokenize(query));
    var rawTokens = finishPipeline(surface, index.morph, index.features, null);
    var corrections = [];
    var tokens = rawTokens;
    if (index.spellCorrect && index.surfaceVocabList) {
      tokens = finishPipeline(postSpellRawTokens(correctSurfaceTokens(surface, index, corrections)), index.morph, index.features, null);
    }
    var counts = {};
    tokens.forEach(function (t) { counts[t] = (counts[t] || 0) + 1; });
    // Re-derive the query vector with the index's own IDF table.
    var N = index.docCount, df = index.df;
    var qvec = {}, qnormSq = 0;
    Object.keys(counts).forEach(function (term) {
      var tf = index.representation === "bow" ? counts[term] : 1 + Math.log(counts[term]);
      // Out-of-vocabulary terms get the df=0 IDF weight. They cannot match
      // any document, but (unless oovDilution is off) they still dilute the
      // query vector's norm, so a query full of unknown words cannot reach
      // a high cosine merely because one known word matched a 1-word pattern.
      var idfVal = Math.log((N + 1) / ((df[term] || 0) + 1)) + 1;
      var wgt = index.representation === "bow" ? tf : tf * idfVal;
      qnormSq += wgt * wgt;
      if (df[term]) qvec[term] = wgt; // OOV terms dilute but never match
      else if (index.oovDilution === false) qnormSq -= wgt * wgt;
    });
    var qnorm = Math.sqrt(qnormSq) || 1;
    Object.keys(qvec).forEach(function (t) { qvec[t] /= qnorm; });

    var bestByIntent = {};
    index.docs.forEach(function (doc) {
      var score = 0;
      Object.keys(qvec).forEach(function (term) { if (doc.vector[term]) score += qvec[term] * doc.vector[term]; });
      if (score <= 0) return;
      var cur = bestByIntent[doc.intentId];
      if (!cur || score > cur.patternScore) {
        if (!cur) cur = bestByIntent[doc.intentId] = { intentId: doc.intentId, score: 0, patternScore: 0, centroidScore: 0, pattern: doc.pattern, patternVector: doc.vector };
        cur.patternScore = score; cur.pattern = doc.pattern; cur.patternVector = doc.vector;
      }
    });
    if (index.centroids) {
      Object.keys(index.centroids).forEach(function (id) {
        var cvec = index.centroids[id], cscore = 0;
        Object.keys(qvec).forEach(function (term) { if (cvec[term]) cscore += qvec[term] * cvec[term]; });
        if (cscore <= 0) return;
        var cur = bestByIntent[id];
        if (!cur) cur = bestByIntent[id] = { intentId: id, score: 0, patternScore: 0, centroidScore: 0, pattern: null };
        cur.centroidScore = cscore;
      });
    }
    Object.keys(bestByIntent).forEach(function (id) {
      var e = bestByIntent[id];
      e.score = index.scoreMode === "centroid" ? e.centroidScore
        : index.scoreMode === "max" ? Math.max(e.patternScore, e.centroidScore)
        : e.patternScore;
    });
    var ranked = Object.keys(bestByIntent).map(function (k) { return bestByIntent[k]; })
      .filter(function (e) { return e.score > 0; })
      .sort(function (a, b) { return b.score - a.score; });
    return {
      tokens: tokens,
      rawTokens: rawTokens,
      corrections: corrections,
      qvec: qvec,
      intentId: ranked.length ? ranked[0].intentId : null,
      score: ranked.length ? ranked[0].score : 0,
      second: ranked.length > 1 ? ranked[1] : null,
      margin: ranked.length > 1 ? ranked[0].score - ranked[1].score : (ranked.length ? ranked[0].score : 0),
      pattern: ranked.length ? ranked[0].pattern : null,
      ranked: ranked.slice(0, 5)
    };
  }

  var api = {
    normalizeText: normalizeText,
    tokenize: tokenize,
    removeStopwords: removeStopwords,
    porterStem: porterStem,
    lemmatizeToken: lemmatizeToken,
    pipeline: pipeline,
    preprocess: preprocess,
    splitSentences: splitSentences,
    decodeHtmlEntities: decodeHtmlEntities,
    stripHtmlTags: stripHtmlTags,
    canonicalizeUrlsEmails: canonicalizeUrlsEmails,
    buildIndex: buildIndex,
    searchIndex: searchIndex,
    editDistance: editDistance,
    correctToken: correctToken,
    STOPWORDS: STOPWORDS,
    NEGATIONS: NEGATIONS,
    LEMMA_MAP: LEMMA_MAP
  };

  if (typeof module !== "undefined" && module.exports) module.exports = api;
  global.ZoshieNLP = api;
})(typeof window !== "undefined" ? window : globalThis);
