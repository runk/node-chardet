import type { Match } from '../match';
import type { Context } from '.';
import { generatedSBCSModels } from './models/generated';
import type { GeneratedSBCSModel } from './models/types';
import { prepareSBCSModels, scoreSBCS } from './sbcs-scoring';

const preparedSBCSModels = prepareSBCSModels(
  generatedSBCSModels as readonly GeneratedSBCSModel[],
);

export function analyseGeneratedSBCS(context: Context): Match[] {
  // NUL bytes are weak evidence for a single-byte text encoding and are
  // common in UTF-16/32. Keep an otherwise strong SBCS model from outranking
  // the Unicode recognisers on short, BOM-less input.
  let confidenceCeiling =
    context.inputLen === 0 ? 1 : 1 - context.byteStats[0] / context.inputLen;
  return scoreSBCS(context.inputBytes, preparedSBCSModels, context.c1Bytes)
    .filter((value) => value.confidence > 0)
    .map(({ encoding, language, confidence }) => {
      confidenceCeiling = Math.min(confidenceCeiling, confidence / 100);
      return {
        name: encoding,
        lang: language,
        confidence: confidenceCeiling,
      };
    });
}
