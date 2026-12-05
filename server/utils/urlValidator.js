const dns = require("node:dns/promises");
const ipaddr = require("ipaddr.js");

async function validatePublicUrl(value) {
  const url = new URL(value);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are allowed.");
  }

  if (url.username || url.password) {
    throw new Error("URLs containing credentials are not allowed.");
  }

  const hostname = url.hostname.replace(/^\[|\]$/g, "");

  if (hostname === "localhost" || hostname.endsWith(".localhost")) {
    throw new Error("Local addresses are not allowed.");
  }
  const allowedPort = url.protocol === "https:" ? "443" : "80";

  if (url.port && url.port !== allowedPort) {
    throw new Error("Only standard HTTP and HTTPS ports are allowed.");
  }
  let addresses;

  if (ipaddr.isValid(hostname)) {
    addresses = [{ address: hostname }];
  } else {
    addresses = await dns.lookup(hostname, { all: true, verbatim: true });
  }

  if (addresses.length === 0) {
    throw new Error("The hostname could not be resolved.");
  }

  for (const item of addresses) {
    const address = ipaddr.parse(item.address);

    if (address.kind() === "ipv6" && address.isIPv4MappedAddress()) {
      if (address.toIPv4Address().range() !== "unicast") {
        throw new Error("Private or reserved IP addresses are not allowed.");
      }
    } else if (address.range() !== "unicast") {
      throw new Error("Private or reserved IP addresses are not allowed.");
    }
  }

  return {
    url,
    addresses,
  };
}

module.exports = { validatePublicUrl };