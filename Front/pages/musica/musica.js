/* Detalhes da faixa: carrega dados reais da API e conecta o player global. */
(function () {
    "use strict";
    function formatDuration(value) {
        if (value === null || value === undefined || value === "") return "—";
        if (typeof value === "string" && value.includes(":")) return value;
        var seconds = Number(value);
        if (!Number.isFinite(seconds) || seconds < 0) return "—";
        return String(Math.floor(seconds / 60)).padStart(2, "0") + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
    }
    function setText(id, value, fallback) {
        var node = document.getElementById(id);
        if (node) node.textContent = value === null || value === undefined || value === "" ? (fallback || "—") : String(value);
    }
    function showError(message) {
        setText("music-title", "NÃO FOI POSSÍVEL CARREGAR");
        setText("music-description", message || "Ocorreu um erro ao carregar esta faixa.");
        var button = document.getElementById("play-button");
        if (button) button.disabled = true;
    }
    document.addEventListener("DOMContentLoaded", async function () {
        var id = new URLSearchParams(window.location.search).get("id");
        if (!id || !/^\d+$/.test(id)) { showError("Identificador da música inválido. Volte ao catálogo e escolha uma faixa."); return; }
        var title = document.getElementById("music-title");
        if (title) title.textContent = "CARREGANDO...";
        try {
            var track = await PrimataAPI.get("/musicas/" + encodeURIComponent(id));
            if (!track) { showError("A API não retornou os dados desta música."); return; }
            var duration = formatDuration(track.duracao);
            setText("music-title", track.titulo || track.nome, "Música sem título");
            setText("music-album", track.tituloAlbum || track.album, "LANÇAMENTO AVULSO");
            setText("music-genre", track.genero, "GÊNERO NÃO INFORMADO");
            setText("music-duration", duration);
            setText("music-release", track.dataLancamento ? new Date(track.dataLancamento).toLocaleDateString("pt-BR") : "—");
            setText("music-duration-box", duration);
            setText("music-genre-box", track.genero);
            setText("music-id", track.idMusica || id);
            setText("music-description", track.descricao || "Esta faixa ainda não possui uma descrição.");
            var artist = document.getElementById("music-artist");
            if (artist) {
                artist.textContent = track.nomeArtista || "ARTISTA NÃO INFORMADO";
                if (track.idArtista) artist.href = "../perfil-artista/index.html?id=" + encodeURIComponent(track.idArtista);
                else artist.removeAttribute("href");
            }
            var cover = document.getElementById("music-cover");
            var coverUrl = PrimataAPI.mediaUrl(track.capa);
            if (cover && coverUrl) {
                cover.innerHTML = "";
                var image = document.createElement("img");
                image.src = coverUrl; image.alt = "Capa de " + (track.titulo || "música");
                cover.appendChild(image);
            }
            var play = document.getElementById("play-button");
            if (play) {
                play.disabled = !track.audioUrl;
                if (!track.audioUrl) play.title = "Esta faixa ainda não possui arquivo de áudio.";
                play.addEventListener("click", function () {
                    if (window.PrimataPlayer) window.PrimataPlayer.play({
                        titulo: track.titulo, artista: track.nomeArtista, audioUrl: track.audioUrl,
                        capa: track.capa, capaUrl: track.capa
                    });
                });
            }
            var like = document.getElementById("like-button");
            if (like) like.addEventListener("click", async function () {
                like.disabled = true;
                try { await PrimataAPI.post("/musicas/" + encodeURIComponent(id) + "/curtir"); like.textContent = "♥ CURTIDA"; }
                catch (error) { like.disabled = false; if (window.mostrarErroAPI) mostrarErroAPI(error); else alert(error.message); }
            });
        } catch (error) {
            showError(error.message || "Falha ao consultar a música.");
        }
    });
})();
