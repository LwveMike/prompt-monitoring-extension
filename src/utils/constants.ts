// TODO: create this also as URL and then match
export const URL_MATCH = new URL('https://chatgpt.com')

export const CONVERSATION_API_REGEX = /\/?backend-.*\/conversation$/
export const EXTENSION_NAMESPACE = 'com.chatgpt.prompt-monitoring-extension'
// TODO: in the future I may use that
// export const CONVERSATION_API_REGEX = /\/?backend-.*\/conversation(\/prepare)?$/

/**
 * The classic emailregex.com regex for RFC 5322-compliant emails. This regex was taken from:
 * @see @link https://github.com/colinhacks/zod/blob/9712a6707f3d4584f222729965f3b78f076f0435/packages/zod/src/v4/core/regexes.ts#L40
 */
// export const EMAIL_REGEX
//   = /(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}\])|(([a-z\-0-9]+\.)+[a-z]{2,}))/gi

/** Practical email validation */
export const EMAIL_REGEX = /(?!\.)(?!.*\.\.)([\w'+\-.]*)[\w+-]@([A-Z0-9][A-Z0-9\-]*\.)+[A-Z]{2,}/gi
export const REDACTED_TOKEN = '[EMAIL_ADDRESS]'
/**
 * 24 hours in ms
 */
export const DISMISSAL_TIME = 86_400_000
export const ACTION_TYPES = ['anonymize', 'dismiss', 'keep'] as const
