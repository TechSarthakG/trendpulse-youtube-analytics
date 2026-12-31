async function loadVideos() {
  const container = document.getElementById("videos");
  container.textContent = "Loading videos...";

  try {
   const region = document.getElementById("region").value;
const response = await fetch("/api/trending?region=" + region);
    if (!response.ok) throw new Error("API failed");

    const videos = await response.json();
    renderChart(videos);

    let totalViews = 0;
    let totalLikes = 0;

    container.replaceChildren();
    container.classList.add("video-grid");

    videos.forEach((video, index) => {
      const views = Number(video.statistics.viewCount || 0);
      const likes = Number(video.statistics.likeCount || 0);

      totalViews += views;
      totalLikes += likes;

      const card = document.createElement("article");
      card.className = "video-card";

      const image = document.createElement("img");
      image.src = video.snippet.thumbnails.medium.url;
      image.alt = video.snippet.title;

      const title = document.createElement("h3");
      title.textContent = `${index + 1}. ${video.snippet.title}`;

      const channel = document.createElement("p");
      channel.textContent = video.snippet.channelTitle;

      const stats = document.createElement("p");
      stats.textContent =
        `👁 ${views.toLocaleString()} views  ·  ` +
        `♥ ${likes.toLocaleString()} likes`;

      card.append(image, title, channel, stats);
      container.append(card);
    });

    document.getElementById("videoCount").textContent = videos.length;
    document.getElementById("totalViews").textContent =
      totalViews.toLocaleString();
    document.getElementById("totalLikes").textContent =
      totalLikes.toLocaleString();

  } catch (error) {
    container.textContent = "Could not load YouTube videos.";
  }
}

document.getElementById("refresh").onclick = loadVideos;

loadVideos();
function renderChart(videos) {
  const chart = document.getElementById("viewsChart");
  chart.replaceChildren();

  const top = [...videos]
    .sort((a, b) =>
      Number(b.statistics.viewCount) - Number(a.statistics.viewCount)
    )
    .slice(0, 8);

  const max = Math.max(
    1, ...top.map(v => Number(v.statistics.viewCount || 0))
  );

  top.forEach((video, index) => {
    const views = Number(video.statistics.viewCount || 0);

    const row = document.createElement("div");
    row.className = "chart-row";

    const label = document.createElement("p");
    label.textContent = `${index + 1}. ${video.snippet.title}`;

    const track = document.createElement("div");
    track.className = "chart-track";

    const bar = document.createElement("div");
    bar.className = "chart-bar";
    bar.style.width = `${(views / max) * 100}%`;

    track.append(bar);
    row.append(label, track);
    chart.append(row);
  });
}
document.getElementById("search").addEventListener("input", function () {
  const query = this.value.toLowerCase().trim();

  document.querySelectorAll(".video-card").forEach(card => {
    const matches = card.textContent.toLowerCase().includes(query);
    card.style.display = matches ? "" : "none";
  });
});

document.getElementById("refresh").addEventListener("click", function () {
  document.getElementById("search").value = "";
});
document.getElementById("region").addEventListener("change", function () {
  document.getElementById("search").value = "";
  loadVideos();
});
