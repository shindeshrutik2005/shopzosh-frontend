/* eslint-disable */
import ZoshieNLP from './nlp-engine';
import ZOSHIE_KNOWLEDGE_BASE from './knowledge-base';

if (typeof globalThis !== 'undefined') {
  globalThis.ZoshieNLP = ZoshieNLP;
  globalThis.ZOSHIE_KNOWLEDGE_BASE = ZOSHIE_KNOWLEDGE_BASE;
}

const zoshieScript = require('./script-core');

export const ZoshieBot = zoshieScript;
export default zoshieScript;
