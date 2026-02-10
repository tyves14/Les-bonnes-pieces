export function ajoutListenerAvis() {

    const buttonAvis = document.querySelectorAll(".cartes article button");

    for (let button of buttonAvis) {
        button.addEventListener("click", async function (event) {
            const id = event.currentTarget.dataset.id;
            const article = event.currentTarget.parentElement;

            // Afficher ou masquer les avis existants
            const avisExistant = article.querySelector(".avis");

            if (avisExistant) {
                avisExistant.remove();
                return;
            }

            try {
                const reponse = await fetch(`http://localhost:8081/pieces/${id}/avis`);

                if (!reponse.ok) {
                    throw new Error("Erreur serveur");
                }

                const avis = await reponse.json();

                window.localStorage.setItem(`avis-piece-${id}`, JSON.stringify(avis));

                afficherAvis(article, avis);

            } catch (error) {
                console.error("Impossible de charger les avis");
            }
        })
    }
}

export function afficherAvis(article, avis) {
    const avisElement = document.createElement("p");
    avisElement.classList.add("avis");

    for (let avisPiece of avis) {
        const p = document.createElement("p");
        p.innerHTML = `<b>${avisPiece.utilisateur} : </b> ${avisPiece.commentaire}`;
        avisElement.appendChild(p);
    }

    article.appendChild(avisElement);
}

export function ajoutListenerEnvoyerAvis() {
    const formulaireAvis = document.querySelector(".formulaire-avis");

    formulaireAvis.addEventListener("submit", async function (event) {
        event.preventDefault();

        const avis = {
            pieceId: parseInt(event.target.querySelector("[name=piece-id]").value),
            utilisateur: event.target.querySelector("[name=utilisateur]").value,
            commentaire: event.target.querySelector("[name=commentaire]").value,
            nbEtoiles: event.target.querySelector("[name=nb-etoiles]").value
        };

        if (!avis.pieceId || !avis.utilisateur || !avis.commentaire || !avis.nbEtoiles) {
            alert("Tous les champs sont obligatoires");
            return;
        }

        // Création de la charge utile au format JSON
        const chargeUtile = JSON.stringify(avis);

        try {
            const reponse = await fetch("http://localhost:8081/avis", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: chargeUtile
            });

            if (!reponse.ok) {
                throw new Error("Erreur lors de l'envoi de l'avis");
            }

            console.log("Avis envoyé avec succès");
            formulaireAvis.reset();

        } catch (error) {
            console.error("Impossible d'envoyer l'avis : ", error.message);
        }
    })
}

export async function afficherGraphiqueAvis() {
    // Calcul du nombre total de commentaires par quantité d'étoiles attribuées
    const reponse = await fetch("http://localhost:8081/avis");
    const avis = await reponse.json();

    const nb_commentaires = [0, 0, 0, 0, 0];

    for (let commentaire of avis) {
        if (commentaire.nbEtoiles >= 1 && commentaire.nbEtoiles <= 5) {
            nb_commentaires[commentaire.nbEtoiles - 1]++;
        }
    }

    // Légende qui s'affichera sur la gauche à côté de la barre horizontale
    const labels = ["5", "4", "3", "2", "1"];

    // Données et personnalisation du graphique
    const data = {
        labels: labels,
        datasets: [{
            label: "Étoiles attribuées",
            data: nb_commentaires.reverse(),
            backgroundColor: "rgba(116, 81, 235, 1)",
        }]
    }

    // Objet de configuration final
    const config = {
        type: "bar",
        data: data,
        options: {
            indexAxis: "y"
        }
    }

    // Rendu du graphique dans l'élément canvas
    const canvas = document.querySelector("#graphique-avis");

    if (!canvas) {
        console.error("Canvas #graphique-avis introuvable");
        return;
    }

    new Chart(canvas, config);

    // Récupération des pièces depuis le localStorage
    const piecesJSON = window.localStorage.getItem("pieces");
    const pieces = JSON.parse(piecesJSON);

    // Calcul du nombre de commentaires
    let nbCommentairesDispo = 0;
    let nbCommentairesNonDispo = 0;

    for (let i = 0; i < avis.length; i++) {
        const piece = pieces.find(p => p.id === avis[i].pieceId);

        if (piece) {
            if (piece.disponibilite) {
                nbCommentairesDispo++;
            } else {
                nbCommentairesNonDispo++;
            }
        }
    }

    // Légende qui s'affichera sur la gauche à côté de la barre horizontale
    const labelsDispo = ["Disponibles", "Non disponibles"];

    // Données et personnalisation du graphique
    const dataDispo = {
        labels: labelsDispo,
        datasets: [{
            label: "Nombre de commentaires",
            data: [nbCommentairesDispo, nbCommentairesNonDispo],
            backgroundColor: "rgba(235, 210, 81, 1)"
        }]
    }

    // Objet de configuration final
    const configDispo = {
        type: "bar",
        data: dataDispo
    }    
    
    // Rendu du graphique dans l'élément canvas
    new Chart(document.querySelector("#graphique-dispo"), configDispo);
}