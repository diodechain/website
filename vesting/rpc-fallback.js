(function () {
  function isContractFailure(error) {
    var message = error && (error.message || error.data || "");
    message = String(message).toLowerCase();
    return message.indexOf("revert") !== -1 ||
      message.indexOf("invalid opcode") !== -1 ||
      message.indexOf("out of gas") !== -1;
  }

  function responseFailed(result) {
    var items = Array.isArray(result) ? result : [result];
    if (!items.length) {
      return true;
    }
    return items.some(function (item) {
      return !item || (item.error && item.result === undefined);
    });
  }

  function FallbackProvider(urls) {
    this.urls = (urls || []).filter(Boolean);
    this.host = this.urls[0] || "";
    this.connected = this.urls.length > 0;
  }

  FallbackProvider.prototype.send = function (payload, callback) {
    var urls = this.urls;
    var index = 0;
    var finished = false;
    var lastError = new Error("No network endpoint could provide this data.");

    function finish(error, result) {
      if (finished) {
        return;
      }
      finished = true;
      callback(error, result);
    }

    function attempt() {
      if (finished) {
        return;
      }
      if (index >= urls.length) {
        finish(lastError);
        return;
      }

      var url = urls[index++];
      var xhr = new XMLHttpRequest();
      var settled = false;
      xhr.open("POST", url, true);
      xhr.setRequestHeader("Content-Type", "application/json");
      xhr.timeout = 12000;

      function fail(error) {
        if (settled || finished) {
          return;
        }
        settled = true;
        lastError = error;
        attempt();
      }

      xhr.onreadystatechange = function () {
        if (xhr.readyState !== 4 || settled || finished) {
          return;
        }
        if (xhr.status < 200 || xhr.status >= 300) {
          fail(new Error("Network endpoint returned HTTP " + xhr.status + "."));
          return;
        }

        var result;
        try {
          result = JSON.parse(xhr.responseText);
        } catch (error) {
          fail(new Error("Network endpoint returned an unreadable response."));
          return;
        }

        if (responseFailed(result)) {
          var items = Array.isArray(result) ? result : [result];
          var rpcError = items[0] && items[0].error;
          var rpcFailure = new Error((rpcError && rpcError.message) || "Network endpoint returned an error.");
          if (rpcError && isContractFailure(rpcError)) {
            settled = true;
            finish(rpcFailure);
            return;
          }
          fail(rpcFailure);
          return;
        }

        settled = true;
        finish(null, result);
      };

      xhr.onerror = function () {
        fail(new Error("Network endpoint could not be reached."));
      };
      xhr.ontimeout = function () {
        fail(new Error("Network endpoint timed out."));
      };

      try {
        xhr.send(JSON.stringify(payload));
      } catch (error) {
        fail(error);
      }
    }

    if (!urls.length) {
      finish(lastError);
      return;
    }
    attempt();
  };

  FallbackProvider.prototype.sendAsync = FallbackProvider.prototype.send;
  FallbackProvider.prototype.disconnect = function () {};
  FallbackProvider.prototype.isConnected = function () {
    return this.connected;
  };

  window.DiodeFallbackProvider = FallbackProvider;
})();
