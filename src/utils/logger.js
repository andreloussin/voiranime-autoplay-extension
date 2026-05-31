const PREFIX = '[AutoNextPlayer]';

function formatMessage(message) {
  if (typeof message === 'string') {
    return `${PREFIX} ${message}`;
  }
  return PREFIX;
}

export function debug(message, ...params) {
  console.debug(formatMessage(message), ...params);
}

export function info(message, ...params) {
  console.info(formatMessage(message), ...params);
}

export function warn(message, ...params) {
  console.warn(formatMessage(message), ...params);
}
