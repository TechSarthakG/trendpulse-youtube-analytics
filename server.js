const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

const files = {
  "/": ["index.html", "text/html"],
  "/style.css": ["style.css", "text/css"],
  "/app.js": ["app.js", "text/javascript"]
};

http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://localhost");

  if (url.pathname === "/api/trending") {
    try {
      const params = new URLSearchParams({
        part: "snippet,statistics",
        chart: "mostPopular",
       regionCode: url.searchParams.get("region") || "US",
        maxResults: "10",
        key: process.env.YOUTUBE_API_KEY
      });

      const response = await fetch(
        "https://youtube.googleapis.com/youtube/v3/videos?" + params
      );

      if (!response.ok) throw new Error("Request failed");

      const data = await response.json();
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data.items));
    } catch (error) {
      res.writeHead(502);
      res.end("Could not load YouTube data");
    }
    return;
  }

  const file = files[url.pathname];

  if (!file) {
    res.writeHead(404);
    res.end("Page not found");
    return;
  }

  fs.readFile(path.join(__dirname, "public", file[0]), (err, data) => {
    if (err) {
      res.writeHead(404);
      res.end("File not found");
      return;
    }

    res.writeHead(200, { "Content-Type": file[1] });
    res.end(data);
  });
}).listen(3000, "127.0.0.1", () => {
  console.log("Dashboard running at http://localhost:3000");
});