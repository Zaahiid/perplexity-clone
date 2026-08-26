/**
 * The five focus modes the reference backend accepts in the `focusMode` field
 * (src/websocket/messageHandler.ts > searchHandlers). The Cairn design put a
 * Quick / Deep Research picker in this slot; these are what the backend can
 * actually route, so they take its place.
 *
 * `staged` marks modes that run a multi-pass agent and get the full-page
 * progress screen instead of the inline stage list.
 */
export type FocusMode = {
  id: string;
  label: string;
  timing: string;
  description: string;
  staged: boolean;
};

export const FOCUS_MODES: FocusMode[] = [
  {
    id: 'webSearch',
    label: 'Web',
    timing: '~4s',
    description: 'One pass over the live web index. Short, cited answer.',
    staged: false,
  },
  {
    id: 'academicSearch',
    label: 'Academic',
    timing: '~40s',
    description:
      'Searches journals and preprint servers, reranks by relevance, reconciles disagreements.',
    staged: true,
  },
  {
    id: 'youtubeSearch',
    label: 'YouTube',
    timing: '~6s',
    description: 'Answers from video transcripts, cited back to the timestamp.',
    staged: false,
  },
  {
    id: 'redditSearch',
    label: 'Reddit',
    timing: '~6s',
    description: 'Discussion threads and lived experience rather than publications.',
    staged: false,
  },
  {
    id: 'writingAssistant',
    label: 'Writing',
    timing: '~3s',
    description: 'No search at all — drafts and edits from what you give it.',
    staged: false,
  },
];

export const DEFAULT_MODE = FOCUS_MODES[0];

export function findMode(id: string): FocusMode {
  return FOCUS_MODES.find((m) => m.id === id) ?? DEFAULT_MODE;
}
