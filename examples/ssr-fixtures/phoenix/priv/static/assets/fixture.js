/* Optional host-owned LiveView client. Not part of Syntyr CSS. */
const csrfToken = document.querySelector("meta[name='csrf-token']").content;
const liveSocket = new LiveView.LiveSocket("/live", Phoenix.Socket, {params: {_csrf_token: csrfToken}});
liveSocket.connect();
