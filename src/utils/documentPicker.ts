import {
  errorCodes,
  isErrorWithCode,
  pick,
  types,
} from '@react-native-documents/picker';

import type {ClaimDocument} from '../types';

/**
 * Thin wrapper around the native document picker.
 *
 * The screen should not have to know about picker response shapes or error
 * codes, so everything is normalised here into `ClaimDocument` objects and a
 * cancelled picker simply comes back as an empty array.
 */

export type PickKind = 'image' | 'any';

/** Counter that keeps attachment ids unique within a session. */
let documentSequence = 0;

export class DocumentPickerFailure extends Error {}

export async function pickClaimDocuments(
  kind: PickKind,
  maxFiles: number,
): Promise<ClaimDocument[]> {
  if (maxFiles <= 0) {
    return [];
  }

  try {
    const picked = await pick({
      type: kind === 'image' ? [types.images] : [types.allFiles],
      allowMultiSelection: maxFiles > 1,
    });

    return picked.slice(0, maxFiles).map(file => {
      documentSequence += 1;
      return {
        id: `doc-local-${Date.now()}-${documentSequence}`,
        name: file.name ?? 'Untitled file',
        uri: file.uri,
        size: file.size,
        mimeType: file.type ?? 'application/octet-stream',
      };
    });
  } catch (error) {
    // Backing out of the system picker is not a failure worth reporting.
    if (isErrorWithCode(error) && error.code === errorCodes.OPERATION_CANCELED) {
      return [];
    }
    if (isErrorWithCode(error) && error.code === errorCodes.IN_PROGRESS) {
      return [];
    }
    throw new DocumentPickerFailure(
      'The file picker could not be opened. Please try again.',
    );
  }
}

export function isImageDocument(document: ClaimDocument): boolean {
  return document.mimeType.startsWith('image/') && document.uri.length > 0;
}
