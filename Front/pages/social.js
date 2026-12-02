/* PRIMATA ARCHIVE - FUNÇÕES SOCIAIS CONECTADAS À API */

document.addEventListener("DOMContentLoaded", function () {
    iniciarPlayerSocial();
    iniciarPublicacao();
    iniciarCriacaoComunidade();
    iniciarEdicaoPerfil();
});

function iniciarPlayerSocial() {
    var botoes = document.querySelectorAll(".player .pixel-button");
    var tocar = false;

    if (botoes.length) {
        var principal = document.querySelector(".player .pixel-button:not(.alt)");
        if (principal) {
            principal.addEventListener("click", function () {
                tocar = !tocar;
                principal.textContent = tocar ? "Ⅱ" : "▶";
            });
        }
    }
}

function iniciarComentarios() {
    document.querySelectorAll(".actions").forEach(function (actions) {
        var button = Array.from(actions.querySelectorAll("button")).find(function (item) {
            return item.textContent.trim() === "ENVIAR";
        });

        if (!button) return;

        button.addEventListener("click", async function () {
            var input = actions.querySelector("input");
            if (!input || !input.value.trim()) {
                alert("Digite um comentário antes de enviar.");
                return;
            }

            try {
                await PrimataAPI.post("/comentarios", {
                    conteudo: input.value.trim(),
                    publicacaoId: Number(obterIdDaURL("id") || obterIdDaURL("postId"))
                });

                input.value = "";
                alert("Comentário enviado!");
            } catch (error) {
                mostrarErroAPI(error);
            }
        });
    });
}

function iniciarComunidades() {
    document.querySelectorAll("button").forEach(function (button) {
        if (button.textContent.trim() !== "ENTRAR NA COMUNIDADE") return;

        button.addEventListener("click", async function () {
            var id = obterIdDaURL("id");
            if (!id) {
                alert("Esta comunidade precisa de um ID vindo do backend.");
                return;
            }

            try {
                await PrimataAPI.post("/comunidades/" + id + "/entrar");
                button.textContent = "✓ MEMBRO DA COMUNIDADE";
                button.disabled = true;
            } catch (error) {
                mostrarErroAPI(error);
            }
        });
    });
}

function iniciarPublicacao() {
    var pagina = window.location.pathname.toLowerCase();
    if (!pagina.includes("criar-publicacao")) return;

    var campos = document.querySelectorAll(".field");
    var select = campos[0] ? campos[0].querySelector("select") : null;
    var inputs = document.querySelectorAll("input");
    var textarea = document.querySelector("textarea");
    var publicar = localizarBotao("PUBLICAR");
    var rascunho = localizarBotao("SALVAR RASCUNHO");

    if (publicar) publicar.addEventListener("click", function () { enviarPublicacao("PUBLICADA"); });
    if (rascunho) rascunho.addEventListener("click", function () { enviarPublicacao("RASCUNHO"); });

    async function enviarPublicacao(status) {
        var titulo = inputs[0] ? inputs[0].value.trim() : "";
        var conteudo = textarea ? textarea.value.trim() : "";
        var link = inputs[1] ? inputs[1].value.trim() : "";

        if (!titulo || !conteudo) {
            alert("Preencha título e conteúdo.");
            return;
        }

        try {
            await PrimataAPI.post("/publicacoes", {
                idComunidade: select && select.value ? Number(select.value) : null,
                titulo: titulo,
                conteudo: conteudo,
                imagem: link || null,
                status: status
            });
            alert(status === "RASCUNHO" ? "Rascunho salvo!" : "Publicação criada!");
        } catch (error) {
            mostrarErroAPI(error);
        }
    }
}

function iniciarCriacaoComunidade() {
    var pagina = window.location.pathname.toLowerCase();
    if (!pagina.includes("criar-comunidade")) return;

    var inputs = document.querySelectorAll("input");
    var textarea = document.querySelector("textarea");
    var selects = document.querySelectorAll("select");
    var button = localizarBotao("CRIAR COMUNIDADE");

    if (!button) return;

    button.addEventListener("click", async function () {
        if (!inputs[0] || !inputs[0].value.trim() || !inputs[1] || !inputs[1].value.trim()) {
            alert("Preencha o nome e o identificador.");
            return;
        }

        try {
            await PrimataAPI.post("/comunidades", {
                nome: inputs[0].value.trim(),
                identificador: inputs[1].value.trim(),
                descricao: textarea ? textarea.value.trim() : "",
                categoria: selects[0] ? selects[0].value : null,
                privacidade: selects[1] ? selects[1].value : null
            });
            window.location.href = "../comunidade/index.html";
        } catch (error) {
            mostrarErroAPI(error);
        }
    });
}

function iniciarEdicaoPerfil() {
    var pagina = window.location.pathname.toLowerCase();
    if (!pagina.includes("editar-perfil")) return;

    var username = document.getElementById("profile-username");
    var displayName = document.getElementById("profile-display-name");
    var textarea = document.getElementById("profile-bio");
    var button = localizarBotao("SALVAR ALTERAÇÕES");
    var fileInput = document.getElementById("profile-photo-input");
    var changePhoto = document.getElementById("change-profile-photo");
    var avatar = document.getElementById("profile-avatar");
    var photoStatus = document.getElementById("profile-photo-status");

    function showAvatar(url, name) {
        if (!avatar) return;
        avatar.innerHTML = "";
        if (url) {
            var img = document.createElement("img");
            img.src = PrimataAPI.mediaUrl(url) + (url.indexOf("?") >= 0 ? "&" : "?") + "v=" + Date.now();
            img.alt = "Foto de perfil";
            img.onerror = function () { avatar.textContent = (name || "PA").slice(0, 2).toUpperCase(); };
            avatar.appendChild(img);
        } else avatar.textContent = (name || "PA").slice(0, 2).toUpperCase();
    }

    PrimataAPI.get("/usuarios/me").then(function (data) {
        if (username) username.value = data.nome || data.username || "";
        if (displayName) displayName.value = data.nomeExibicao || data.nome || "";
        if (textarea) textarea.value = data.bio || "";
        showAvatar(data.foto, data.nome);
    }).catch(function (error) { mostrarErroAPI(error); });

    if (changePhoto && fileInput) {
        changePhoto.addEventListener("click", function () { fileInput.click(); });
        fileInput.addEventListener("change", async function () {
            var file = fileInput.files && fileInput.files[0];
            if (!file) return;
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                alert("Escolha uma imagem JPG, PNG ou WEBP."); fileInput.value = ""; return;
            }
            if (file.size > 5 * 1024 * 1024) {
                alert("A imagem deve ter no máximo 5 MB."); fileInput.value = ""; return;
            }
            var form = new FormData(); form.append("foto", file);
            changePhoto.disabled = true;
            if (photoStatus) photoStatus.textContent = "ENVIANDO IMAGEM...";
            try {
                var result = await PrimataAPI.upload("/usuarios/me/foto", form);
                showAvatar(result.foto, username ? username.value : "PA");
                if (photoStatus) photoStatus.textContent = "FOTO ATUALIZADA!";
            } catch (error) {
                if (photoStatus) photoStatus.textContent = "NÃO FOI POSSÍVEL ENVIAR.";
                mostrarErroAPI(error);
            } finally { changePhoto.disabled = false; fileInput.value = ""; }
        });
    }

    if (button) button.addEventListener("click", async function () {
        button.disabled = true;
        try {
            await PrimataAPI.put("/usuarios/me", {
                nome: username ? username.value.trim() : "",
                nomeExibicao: displayName ? displayName.value.trim() : "",
                bio: textarea ? textarea.value.trim() : ""
            });
            alert("Perfil atualizado!");
        } catch (error) { mostrarErroAPI(error); }
        finally { button.disabled = false; }
    });
}

function iniciarNotificacoes() {
    var button = localizarBotao("MARCAR TODAS COMO LIDAS");
    if (!button) return;

    button.addEventListener("click", async function () {
        try {
            await PrimataAPI.patch("/notificacoes/marcar-todas-como-lidas");
            document.querySelectorAll(".notification.unread").forEach(function (item) {
                item.classList.remove("unread");
            });
        } catch (error) {
            mostrarErroAPI(error);
        }
    });
}

function localizarBotao(texto) {
    return Array.from(document.querySelectorAll("button")).find(function (button) {
        return button.textContent.trim() === texto;
    });
}

function obterIdDaURL(nome) {
    return new URLSearchParams(window.location.search).get(nome);
}
