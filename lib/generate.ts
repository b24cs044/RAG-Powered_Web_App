import { config } from "./config";
import { isRetryable } from "./errors";
import { getGemini } from "./gemini";

/** Tries the main model, then each fallback. */
export async function withFallback<T>(run: (model: string) => Promise<T>): Promise<T> {
  let last: unknown;
  for (const model of [config.generationModel, ...config.fallbackModels]) {
    try {
      return await run(model);
    } catch (error) {
      last = error;
      if (!isRetryable(error)) break;
      console.warn(`${model} failed, trying the next model`);
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  }
  throw last;
}

export const ai = () => getGemini().models;