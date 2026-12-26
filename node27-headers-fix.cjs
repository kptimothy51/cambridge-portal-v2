const http = require('http');
const origEmit = http.Server.prototype.emit;

http.Server.prototype.emit = function (event, req, res, ...rest) {
  if (event === 'request' && req && req.headers && Object.getPrototypeOf(req.headers) === null) {
    req.headers = Object.assign({}, req.headers);
  }
  return origEmit.call(this, event, req, res, ...rest);
};
