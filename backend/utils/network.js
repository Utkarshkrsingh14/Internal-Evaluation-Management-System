const dns = require('dns');
const tls = require('tls');

/**
 * Configures fallback public DNS when Node defaults to loopback-only DNS
 * (preventing querySrv ECONNREFUSED on Windows) and merges system root CAs.
 */
function configureLocalNetwork() {
  const servers = dns.getServers();
  if (servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  if (
    typeof tls.getCACertificates === 'function' &&
    typeof tls.setDefaultCACertificates === 'function'
  ) {
    try {
      tls.setDefaultCACertificates([
        ...tls.getCACertificates('default'),
        ...tls.getCACertificates('system'),
      ]);
    } catch {
      // Keep Node's default CA bundle if system CAs cannot be read.
    }
  }
}

module.exports = { configureLocalNetwork };
