# Forma chatbot

A responsive chatbot connected to the local [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) router. The unified API key is entered in the app and kept in page memory only; refreshing or closing the page clears it. Chat requests go through the local router.

## Run it

1. Install Node.js 20.18 through 24 and clone [FreeLLMAPI](https://github.com/tashfeenahmed/freellmapi) beside this repo as `freellmapi`.
2. In `freellmapi`, run `npm install`, then `npm run dev`.
3. Open [http://localhost:5173](http://localhost:5173), finish local account setup, and add a provider key on the **Keys** page.
4. Copy the unified key shown on the Keys page.
5. In this repo, run `npm start` and open [http://localhost:3000](http://localhost:3000).
6. Open **Settings**, enter the unified FreeLLMAPI key, choose a routing option, and start chatting.

The chatbot expects FreeLLMAPI at `http://127.0.0.1:3001/v1`. Set `FREELLMAPI_BASE_URL` if it runs elsewhere. The chatbot server binds to `127.0.0.1` by default; set `PORT` to use another local port.

FreeLLMAPI requires provider credentials of your own. The free tiers, availability, and quotas depend on each provider.
