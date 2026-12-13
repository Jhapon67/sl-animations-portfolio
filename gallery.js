const artworkGrid = document.querySelector("[data-artwork-grid]");

window.artworks.forEach((artwork) => {
  const link = document.createElement("a");
  link.className = "art-gallery-item";
  link.href = artwork.src;
  link.setAttribute("aria-label", artwork.title);

  const image = document.createElement("img");
  image.src = artwork.src;
  image.alt = artwork.title;
  image.loading = "lazy";
  image.decoding = "async";

  link.append(image);
  artworkGrid.append(link);
});
