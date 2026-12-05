const http = require("node:http");
const https = require("node:https");
const net = require("node:net");
const { validatePublicUrl } = require("./urlValidator");

function requestOnce(url, address) {
  return new Promise((resolve, reject) => {
    const client = url.protocol === "https:" ? https : http;

    const options = {
      method: "GET",
      headers: {
        "User-Agent": "HTTP-Security-Headers-Analyzer/1.0",
        Accept: "*/*",
      },
    };

    // Connect to the IP address that was already validated.
 if (!net.isIP(url.hostname)) {
  options.lookup = (hostname, lookupOptions, callback) => {
    const family = net.isIP(address);

    if (lookupOptions.all) {
      callback(null, [{ address, family }]);
      return;
    }

    callback(null, address, family);
  };
}

    const req = client.request(url, options, (res) => {
      const result = {
        statusCode: res.statusCode,
        headers: res.headers,
      };

      res.destroy();
      resolve(result);
    });

    req.setTimeout(5000, () => {
      req.destroy(new Error("Request timed out."));
    });

    req.on("error", reject);
    req.end();
  });
}

async function fetchHeaders(value) {
  let currentUrl = new URL(value);
  const maxRedirects = 5;

  for (let redirects = 0; ; redirects++) {
    const { url, addresses } = await validatePublicUrl(
      currentUrl.toString()
    );

    const response = await requestOnce(
      url,
      addresses[0].address
    );

    const redirectStatuses = [301, 302, 303, 307, 308];

    if (!redirectStatuses.includes(response.statusCode)) {
      return {
        ...response,
        finalUrl: url.toString(),
        redirects,
      };
    }

    const location = response.headers.location;

    if (!location) {
      return {
        ...response,
        finalUrl: url.toString(),
        redirects,
      };
    }

    if (redirects >= maxRedirects) {
      throw new Error("Too many redirects.");
    }

    currentUrl = new URL(location, url);
  }
}

module.exports = { fetchHeaders };