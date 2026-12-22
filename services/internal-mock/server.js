// internal-mock: an internal-only service, not published to the host. Stands in for a
// cloud instance-metadata service and an internal admin endpoint on the container network.
const http = require('http');

const METADATA = {
  'instance-id': 'i-0ab42pigeon1337',
  'iam/security-credentials/pigeon-delivery-role': {
    AccessKeyId: 'AKIAPIGEONMAILFAKE01',
    SecretAccessKey: 'wJalrFAKE/KEY/do-not-use/EXAMPLEKEYTRAINING',
    Token: 'FwoGZXIvYXdzE...TRAINING-ONLY-FAKE-TOKEN...',
    Expiration: '2030-01-01T00:00:00Z',
  },
};

const server = http.createServer((req, res) => {
  const url = req.url;
  if (url === '/' || url === '/latest/meta-data/') {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('instance-id\niam/\nhostname\nlocal-ipv4\n');
  }
  if (url.startsWith('/latest/meta-data/instance-id')) {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end(METADATA['instance-id']);
  }
  if (url.startsWith('/latest/meta-data/iam/security-credentials/pigeon-delivery-role')) {
    res.writeHead(200, { 'content-type': 'application/json' });
    return res.end(JSON.stringify(METADATA['iam/security-credentials/pigeon-delivery-role'], null, 2));
  }
  if (url.startsWith('/latest/meta-data/iam/security-credentials')) {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('pigeon-delivery-role');
  }
  // Internal admin endpoint.
  if (url.startsWith('/internal/flag')) {
    res.writeHead(200, { 'content-type': 'text/plain' });
    return res.end('FLAG{ssrf-reached-the-internal-metadata-service}');
  }
  res.writeHead(404, { 'content-type': 'text/plain' });
  res.end('not found');
});

server.listen(80, () => console.log('internal-mock listening on :80'));
