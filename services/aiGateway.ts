import * as demoAI from "./demoAI";
import * as realAI from "./geminiService.disabled";

// true = usa OpenRouter | false = usa demo
const USE_REAL_AI = true;

export const AI = USE_REAL_AI ? realAI : demoAI;
