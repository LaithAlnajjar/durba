import type { Diagram } from '../src/diagram';

export const requests: Record<string, Diagram> = {
  'first-request': {
    kind: 'messages',
    label:
      'A browser and a server connect, agree on a key, and only then exchange a request and an answer.',
    actors: ['Browser', 'Server'],
    steps: [
      { from: 'Browser', to: 'Server', text: 'Hello?' },
      { from: 'Server', to: 'Browser', text: 'Hello.', answer: true },
      { by: 'Browser', text: 'connected' },
      { from: 'Browser', to: 'Server', text: 'Let’s encrypt' },
      { from: 'Server', to: 'Browser', text: 'Here’s who I am', answer: true },
      { by: 'Browser', text: 'private' },
      { from: 'Browser', to: 'Server', text: 'GET /orders/17' },
      { from: 'Server', to: 'Browser', text: '200 OK', answer: true },
    ],
  },
  'request-path': {
    kind: 'parts',
    label:
      'A browser reaches a load balancer, which passes the request to one of two apps. Both use one database.',
    parts: [
      { id: 'browser', title: 'Browser', at: [0, 0.5], look: 'person' },
      { id: 'lb', title: 'Load balancer', at: [0, 1.5] },
      { id: 'a', title: 'App', at: [1.1, 1], lines: ['server A'] },
      { id: 'b', title: 'App', at: [1.1, 2], lines: ['server B'] },
      { id: 'db', title: 'Database', at: [2.1, 1.5], look: 'store' },
    ],
    links: [
      { from: 'browser', to: 'lb' },
      { from: 'lb', to: 'a' },
      { from: 'lb', to: 'b' },
      { from: 'a', to: 'db' },
      { from: 'b', to: 'db' },
    ],
  },
  'session-in-memory': {
    kind: 'messages',
    label:
      'The browser signs in at server A, then sends the next request to server B, which does not know it.',
    actors: ['Server A', 'Browser', 'Server B'],
    steps: [
      { from: 'Browser', to: 'Server A', text: 'sign in' },
      { by: 'Server A', text: 'remembers you' },
      { from: 'Server A', to: 'Browser', text: 'welcome', answer: true },
      { from: 'Browser', to: 'Server B', text: 'show my orders' },
      { by: 'Server B', text: 'knows nobody' },
      { from: 'Server B', to: 'Browser', text: '401: who are you?', answer: true },
    ],
  },
  'direct-upload': {
    kind: 'messages',
    label:
      'The browser asks the app for permission, then sends the photo straight to the file store, and tells the app.',
    actors: ['App', 'Browser', 'File store'],
    steps: [
      { from: 'Browser', to: 'App', text: 'may I upload?' },
      { by: 'App', text: 'row: waiting' },
      { from: 'App', to: 'Browser', text: 'signed address', answer: true },
      { from: 'Browser', to: 'File store', text: 'the photo, 5 MB' },
      { from: 'File store', to: 'Browser', text: 'stored', answer: true },
      { from: 'Browser', to: 'App', text: 'it’s there' },
      { by: 'App', text: 'row: ready' },
    ],
  },
  'push-path': {
    kind: 'parts',
    label:
      'Anna sends a message to app A, which saves it and publishes it. App B hears about it and passes it to Ben.',
    parts: [
      { id: 'anna', title: 'Anna', at: [0, 0], look: 'person' },
      { id: 'a', title: 'App A', at: [1.05, 0] },
      { id: 'db', title: 'Messages', at: [2.1, 0], look: 'store' },
      { id: 'channel', title: 'Channel', at: [1.05, 1.1], look: 'queue', here: true },
      { id: 'b', title: 'App B', at: [1.05, 2.2] },
      { id: 'ben', title: 'Ben', at: [0, 2.2], look: 'person' },
    ],
    links: [
      { from: 'anna', to: 'a' },
      { from: 'a', to: 'db', text: '1' },
      { from: 'a', to: 'channel', text: '2' },
      { from: 'channel', to: 'b' },
      { from: 'b', to: 'ben' },
    ],
  },
};
