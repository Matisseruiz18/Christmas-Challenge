document.addEventListener("DOMContentLoaded", () => {
    const fullscreenBtn = document.getElementById("fullscreenBtn");
    const settingsBtn = document.getElementById("settingsBtn");
    const settingsModal = document.getElementById("settingsModal");
    const closeSettingsBtn = document.getElementById("closeSettingsBtn");
    const startEveningBtn = document.getElementById("startEveningBtn");
    const gamesGrid = document.getElementById("gamesGrid");

    const teamsForm = document.getElementById("teamsForm");
    const teamsContainer = document.getElementById("teamsContainer");
    const addTeamBtn = document.getElementById("addTeamBtn");
    const removeLastTeamBtn = document.getElementById("removeLastTeamBtn");
    const teamsError = document.getElementById("teamsError");

    const challengePage = document.getElementById("challengePage");
    const podiumPage = document.getElementById("podiumPage");
    const resetAllScoresBtn = document.getElementById("resetAllScoresBtn");

    const TEAMS_STORAGE_KEY = "christmasChallengeTeams";
    const MATCHUPS_STORAGE_KEY = "christmasChallengeMatchups";
    const HISTORY_STORAGE_KEY = "christmasChallengeHistory";

    const GAMES = [
        {
            id: 1,
            icon: "🍬",
            title: "Candy Tower",
            mode: "individuel",
            scoringType: "podium",
            scoringLabel: "1er : +3 pts • 2e : +2 pts • 3e : +1 pt (attribués à l'équipe du joueur)",
            durationSec: 60,
            summary: "Construisez la tour de bonbons la plus haute et la plus stable. Les points du podium reviennent à l'équipe de chaque joueur.",
            rules: [
                "Les participants jouent individuellement ou chacun leur tour.",
                "Seule la tour debout au coup de sifflet est mesurée.",
                "Les points (3 / 2 / 1) sont crédités directement sur le score de l'équipe."
            ]
        },
        {
            id: 2,
            icon: "🎄",
            title: "Conquête de Noël",
            mode: "individuel",
            scoringType: "winner_5",
            scoringLabel: "Premier gagnant : +5 pts pour son équipe",
            durationSec: 60,
            summary: "Soyez le premier à remporter la manche pour faire gagner 5 points à votre équipe.",
            rules: [
                "Chaque joueur défend les couleurs de son équipe.",
                "Le premier qui gagne marque 5 points pour son équipe.",
                "Aucun point n'est conservé individuellement."
            ]
        },
        {
            id: 3,
            icon: "🎅",
            title: "Défi du Père Noël",
            mode: "equipe",
            scoringType: "winner_5",
            scoringLabel: "Équipe gagnante : +5 pts",
            durationSec: 60,
            summary: "Épreuve collective : l'équipe gagnante remporte directement 5 points.",
            rules: [
                "Les membres de chaque équipe jouent ensemble.",
                "Respectez les consignes de sécurité et le chronomètre.",
                "L'équipe gagnante reçoit +5 points."
            ]
        },
        {
            id: 4,
            icon: "🥤",
            title: "Course de gobelets",
            mode: "individuel",
            scoringType: "winner_4",
            scoringLabel: "Meilleur joueur : +4 pts pour son équipe",
            durationSec: 60,
            summary: "Le meilleur joueur remporte 4 points qui s'ajoutent au total de son équipe.",
            rules: [
                "Chaque participant réalise son passage.",
                "Le meilleur temps ou la meilleure exécution l'emporte.",
                "Les 4 points sont ajoutés à l'équipe du joueur gagnant."
            ]
        },
        {
            id: 5,
            icon: "🧻",
            title: "Jeu de rouleaux",
            mode: "individuel",
            scoringType: "winner_4",
            scoringLabel: "Dernier à faire tomber le rouleau : +4 pts pour son équipe",
            durationSec: 60,
            summary: "Le dernier joueur à faire tomber le rouleau rapporte 4 points à son équipe.",
            rules: [
                "Chacun joue à tour de rôle selon l'ordre établi.",
                "Celui qui fait tomber le rouleau est éliminé de la manche.",
                "Le dernier debout offre +4 points à son équipe."
            ]
        },
        {
            id: 6,
            icon: "🪑",
            title: "Scavenger Hunt Musical Chairs",
            mode: "individuel",
            scoringType: "per_person_1",
            scoringLabel: "Chaque personne assise avec le bon objet : +1 pt pour son équipe",
            durationSec: 60,
            summary: "À l'arrêt de la musique, chaque personne assise avec le bon objet fait gagner 1 point à son équipe.",
            rules: [
                "Cherchez l'objet demandé pendant la musique.",
                "À l'arrêt, asseyez-vous avec l'objet valide.",
                "Chaque validation ajoute +1 point à l'équipe du participant."
            ]
        }
    ];

    const readTeams = () => {
        try {
            const parsed = JSON.parse(localStorage.getItem(TEAMS_STORAGE_KEY) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    const writeTeams = (teams) => {
        localStorage.setItem(TEAMS_STORAGE_KEY, JSON.stringify(teams));
    };

    const readHistory = () => {
        try {
            const parsed = JSON.parse(localStorage.getItem(HISTORY_STORAGE_KEY) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch {
            return [];
        }
    };

    const addHistoryEntry = (teamName, gameTitle, points, detail = "") => {
        if (!points) return;
        const history = readHistory();
        history.unshift({ teamName, gameTitle, points, detail });
        localStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history.slice(0, 60)));
    };

    const resetHistory = () => {
        localStorage.removeItem(HISTORY_STORAGE_KEY);
    };

    const getTeamMembers = (team) => {
        const members = [];
        if (team.member1) members.push(team.member1);
        if (team.member2) members.push(team.member2);
        return members.length ? members : [team.name];
    };

    const awardPointsToTeam = (teamId, points, gameTitle, detail = "") => {
        const teams = readTeams();
        const team = teams.find((t) => String(t.id) === String(teamId));
        if (!team) return null;
        team.score = Math.max(0, (team.score || 0) + points);
        writeTeams(teams);
        addHistoryEntry(team.name, gameTitle, points, detail);
        return team;
    };

    /* =========================================
       PLEIN ÉCRAN
    ========================================= */
    const updateFullscreenButton = () => {
        if (!fullscreenBtn) return;
        const isFullscreen = Boolean(document.fullscreenElement);
        fullscreenBtn.innerHTML = isFullscreen
            ? "🡼 <span>Quitter</span>"
            : "⛶ <span>Plein écran</span>";
        fullscreenBtn.setAttribute(
            "aria-label",
            isFullscreen ? "Quitter le plein écran" : "Plein écran"
        );
    };

    if (fullscreenBtn) {
        fullscreenBtn.addEventListener("click", async () => {
            try {
                if (!document.fullscreenElement) {
                    await document.documentElement.requestFullscreen();
                } else {
                    await document.exitFullscreen();
                }
            } catch (err) {
                console.warn("Impossible de basculer en plein écran :", err);
            }
        });

        document.addEventListener("fullscreenchange", updateFullscreenButton);
        updateFullscreenButton();
    }

    /* =========================================
       MODALE PARAMÈTRES
    ========================================= */
    const openSettings = () => {
        if (!settingsModal) return;
        settingsModal.hidden = false;
    };

    const closeSettings = () => {
        if (!settingsModal) return;
        settingsModal.hidden = true;
    };

    if (settingsBtn && settingsModal && closeSettingsBtn) {
        settingsBtn.addEventListener("click", openSettings);
        closeSettingsBtn.addEventListener("click", closeSettings);

        settingsModal.addEventListener("click", (e) => {
            if (e.target === settingsModal) {
                closeSettings();
            }
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !settingsModal.hidden) {
                closeSettings();
            }
        });
    }

    /* =========================================
       BOUTON "COMMENCER LA SOIRÉE" (index.html)
    ========================================= */
    if (startEveningBtn) {
        startEveningBtn.addEventListener("click", () => {
            window.location.href = "equipes.html";
        });
    }

    /* =========================================
       FORMATION DES ÉQUIPES (equipes.html)
    ========================================= */
    if (teamsForm && teamsContainer && addTeamBtn) {
        const escapeAttr = (value) =>
            String(value || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;");

        const createTeamCard = (index, data = { name: "", member1: "", member2: "" }) => {
            const card = document.createElement("div");
            card.className = "team-card";
            card.innerHTML = `
                <div class="team-card-header">
                    <span class="game-number">Groupe ${index}</span>
                    <button type="button" class="remove-team-btn" aria-label="Supprimer le groupe ${index}">
                        Supprimer
                    </button>
                </div>
                <div class="team-field">
                    <label>Nom du groupe</label>
                    <input type="text" class="team-name-input" placeholder="Ex : Les Lutins" value="${escapeAttr(data.name)}">
                </div>
                <div class="team-field">
                    <label>Joueur 1</label>
                    <input type="text" class="member1-input" placeholder="Prénom du joueur 1" value="${escapeAttr(data.member1)}">
                </div>
                <div class="team-field">
                    <label>Joueur 2</label>
                    <input type="text" class="member2-input" placeholder="Prénom du joueur 2" value="${escapeAttr(data.member2)}">
                </div>
            `;
            return card;
        };

        const syncTeamControls = () => {
            const cards = teamsContainer.querySelectorAll(".team-card");
            const isSingle = cards.length <= 1;

            cards.forEach((card, i) => {
                const badge = card.querySelector(".game-number");
                const removeBtn = card.querySelector(".remove-team-btn");
                if (badge) badge.textContent = `Groupe ${i + 1}`;
                if (removeBtn) {
                    removeBtn.setAttribute("aria-label", `Supprimer le groupe ${i + 1}`);
                    removeBtn.style.visibility = isSingle ? "hidden" : "visible";
                }
            });

            if (removeLastTeamBtn) {
                removeLastTeamBtn.disabled = isSingle;
            }
        };

        const persistDraftTeams = () => {
            const existing = readTeams();
            const cards = teamsContainer.querySelectorAll(".team-card");
            const draft = Array.from(cards).map((card, i) => ({
                id: existing[i]?.id || i + 1,
                name: card.querySelector(".team-name-input").value.trim(),
                member1: card.querySelector(".member1-input").value.trim(),
                member2: card.querySelector(".member2-input").value.trim(),
                score: existing[i]?.score || 0
            }));
            writeTeams(draft);
        };

        const savedTeams = readTeams();

        if (savedTeams.length > 0) {
            savedTeams.forEach((team, idx) => {
                teamsContainer.appendChild(createTeamCard(idx + 1, team));
            });
        } else {
            teamsContainer.appendChild(createTeamCard(1));
            teamsContainer.appendChild(createTeamCard(2));
        }
        syncTeamControls();

        addTeamBtn.addEventListener("click", () => {
            const nextIndex = teamsContainer.querySelectorAll(".team-card").length + 1;
            teamsContainer.appendChild(createTeamCard(nextIndex));
            syncTeamControls();
            persistDraftTeams();
        });

        if (removeLastTeamBtn) {
            removeLastTeamBtn.addEventListener("click", () => {
                const cards = teamsContainer.querySelectorAll(".team-card");
                if (cards.length <= 1) return;
                cards[cards.length - 1].remove();
                syncTeamControls();
                persistDraftTeams();
            });
        }

        teamsContainer.addEventListener("click", (e) => {
            const removeBtn = e.target.closest(".remove-team-btn");
            if (!removeBtn) return;
            const cards = teamsContainer.querySelectorAll(".team-card");
            if (cards.length <= 1) return;
            removeBtn.closest(".team-card").remove();
            syncTeamControls();
            persistDraftTeams();
        });

        teamsContainer.addEventListener("input", persistDraftTeams);

        teamsForm.addEventListener("submit", (e) => {
            e.preventDefault();
            const cards = teamsContainer.querySelectorAll(".team-card");
            const teams = [];
            let hasError = false;

            cards.forEach((card, i) => {
                const name = card.querySelector(".team-name-input").value.trim();
                const member1 = card.querySelector(".member1-input").value.trim();
                const member2 = card.querySelector(".member2-input").value.trim();

                if (!name || !member1 || !member2) {
                    hasError = true;
                    return;
                }

                teams.push({
                    id: i + 1,
                    name,
                    member1,
                    member2,
                    score: 0
                });
            });

            if (hasError || teams.length < 2) {
                if (teamsError) {
                    teamsError.textContent = "Merci d'avoir au moins 2 groupes complets (nom + 2 joueurs par groupe).";
                    teamsError.hidden = false;
                }
                return;
            }

            if (teamsError) teamsError.hidden = true;
            writeTeams(teams);
            resetHistory();
            localStorage.removeItem(MATCHUPS_STORAGE_KEY);
            window.location.href = "jeux.html";
        });
    }

    /* =========================================
       ROUE DES DUELS (jeux.html)
    ========================================= */
    const wheelCanvas = document.getElementById("teamsWheel");
    const spinWheelBtn = document.getElementById("spinWheelBtn");
    const completeDuelBtn = document.getElementById("completeDuelBtn");
    const resetMatchupsBtn = document.getElementById("resetMatchupsBtn");
    const duelBanner = document.getElementById("duelBanner");
    const wheelProgress = document.getElementById("wheelProgress");
    const matchupsList = document.getElementById("matchupsList");

    if (wheelCanvas && spinWheelBtn && duelBanner && matchupsList) {
        const ctx = wheelCanvas.getContext("2d");
        let teams = readTeams();

        const buildRoundRobin = (teamList) => {
            const pairs = [];
            for (let i = 0; i < teamList.length; i++) {
                for (let j = i + 1; j < teamList.length; j++) {
                    pairs.push({
                        id: `${teamList[i].id}-${teamList[j].id}`,
                        teamAId: teamList[i].id,
                        teamBId: teamList[j].id,
                        teamAName: teamList[i].name,
                        teamBName: teamList[j].name,
                        done: false
                    });
                }
            }
            return pairs;
        };

        const teamSignature = teams.map((t) => `${t.id}:${t.name}`).join("|");
        let savedState = null;
        try {
            savedState = JSON.parse(localStorage.getItem(MATCHUPS_STORAGE_KEY) || "null");
        } catch {
            savedState = null;
        }

        let matchups =
            savedState && savedState.signature === teamSignature && Array.isArray(savedState.matchups)
                ? savedState.matchups
                : buildRoundRobin(teams);

        let activeDuelId = savedState?.activeDuelId || null;
        let currentAngle = 0;
        let isSpinning = false;

        const saveState = () => {
            localStorage.setItem(
                MATCHUPS_STORAGE_KEY,
                JSON.stringify({ signature: teamSignature, matchups, activeDuelId })
            );
        };

        const palette = ["#8c1e18", "#13294b", "#0f6b2b", "#6e1612", "#1e3f73", "#187a36"];

        const drawWheel = (angle = 0) => {
            const size = wheelCanvas.width;
            const radius = size / 2;
            ctx.clearRect(0, 0, size, size);

            if (teams.length < 2) {
                ctx.fillStyle = "#0a1830";
                ctx.beginPath();
                ctx.arc(radius, radius, radius, 0, Math.PI * 2);
                ctx.fill();
                ctx.fillStyle = "#ffd54f";
                ctx.font = "bold 18px sans-serif";
                ctx.textAlign = "center";
                ctx.fillText("Ajoutez au moins 2 groupes", radius, radius);
                return;
            }

            const sliceAngle = (Math.PI * 2) / teams.length;

            teams.forEach((team, idx) => {
                const start = angle + idx * sliceAngle;
                const end = start + sliceAngle;

                ctx.beginPath();
                ctx.moveTo(radius, radius);
                ctx.arc(radius, radius, radius - 4, start, end);
                ctx.closePath();
                ctx.fillStyle = palette[idx % palette.length];
                ctx.fill();
                ctx.strokeStyle = "#f6cf68";
                ctx.lineWidth = 2;
                ctx.stroke();

                ctx.save();
                ctx.translate(radius, radius);
                ctx.rotate(start + sliceAngle / 2);
                ctx.fillStyle = "#fff9eb";
                ctx.font = "bold 16px Trebuchet MS, sans-serif";
                ctx.textAlign = "right";
                ctx.fillText(String(team.name || "").slice(0, 16), radius - 18, 6);
                ctx.restore();
            });
        };

        const renderMatchups = () => {
            const doneCount = matchups.filter((m) => m.done).length;
            if (wheelProgress) {
                wheelProgress.textContent = `${doneCount} / ${matchups.length} duels joués`;
            }

            matchupsList.innerHTML = "";
            matchups.forEach((m) => {
                const li = document.createElement("li");
                li.className = "matchup-item";
                if (m.id === activeDuelId) li.classList.add("is-active");
                if (m.done) li.classList.add("is-done");
                li.innerHTML = `
                    <span>${m.teamAName} vs ${m.teamBName}</span>
                    <span>${m.done ? "✓" : "•"}</span>
                `;
                matchupsList.appendChild(li);
            });

            const remaining = matchups.filter((m) => !m.done);
            if (remaining.length === 0 && matchups.length > 0) {
                duelBanner.innerHTML = "🎉 Tous les groupes se sont affrontés !";
                spinWheelBtn.disabled = true;
                if (completeDuelBtn) completeDuelBtn.disabled = true;
            } else {
                spinWheelBtn.disabled = teams.length < 2 || isSpinning;
                const activeDuel = matchups.find((m) => m.id === activeDuelId && !m.done);
                if (completeDuelBtn) completeDuelBtn.disabled = !activeDuel || isSpinning;
                if (activeDuel) {
                    duelBanner.innerHTML = `⚔️ Duel en cours : <span style="color:#ffd54f">${activeDuel.teamAName}</span> VS <span style="color:#4df06b">${activeDuel.teamBName}</span>`;
                }
            }
        };

        drawWheel(currentAngle);
        renderMatchups();

        spinWheelBtn.addEventListener("click", () => {
            const remaining = matchups.filter((m) => !m.done);
            if (remaining.length === 0 || isSpinning) return;

            isSpinning = true;
            spinWheelBtn.disabled = true;
            if (completeDuelBtn) completeDuelBtn.disabled = true;

            const chosenDuel = remaining[Math.floor(Math.random() * remaining.length)];
            activeDuelId = chosenDuel.id;

            const extraSpins = 5 + Math.floor(Math.random() * 4);
            const targetDelta = extraSpins * Math.PI * 2 + Math.random() * Math.PI * 2;
            const startAngle = currentAngle;
            const duration = 3200;
            const startTime = performance.now();

            const animate = (now) => {
                const progress = Math.min((now - startTime) / duration, 1);
                const eased = 1 - Math.pow(1 - progress, 3);
                currentAngle = startAngle + targetDelta * eased;
                drawWheel(currentAngle);

                if (progress < 1) {
                    requestAnimationFrame(animate);
                } else {
                    isSpinning = false;
                    saveState();
                    renderMatchups();
                }
            };

            requestAnimationFrame(animate);
        });

        if (completeDuelBtn) {
            completeDuelBtn.addEventListener("click", () => {
                const duel = matchups.find((m) => m.id === activeDuelId);
                if (!duel) return;

                const winnerChoice = prompt(
                    `Qui a gagné ce duel ?\n1 : ${duel.teamAName}\n2 : ${duel.teamBName}\n(Laisse vide pour égalité)`
                );

                if (winnerChoice === "1") {
                    awardPointsToTeam(duel.teamAId, 1, "Roue des duels", "Victoire duel");
                } else if (winnerChoice === "2") {
                    awardPointsToTeam(duel.teamBId, 1, "Roue des duels", "Victoire duel");
                }

                duel.done = true;
                activeDuelId = null;
                saveState();
                renderMatchups();
            });
        }

        if (resetMatchupsBtn) {
            resetMatchupsBtn.addEventListener("click", () => {
                matchups = buildRoundRobin(teams);
                activeDuelId = null;
                saveState();
                renderMatchups();
            });
        }

        if (resetAllScoresBtn) {
            resetAllScoresBtn.addEventListener("click", () => {
                const reset = readTeams().map((t) => ({ ...t, score: 0 }));
                writeTeams(reset);
                resetHistory();
                alert("Tous les scores ont été remis à 0.");
            });
        }
    }

    /* =========================================
       GRILLE DES 6 JEUX (jeux.html)
    ========================================= */
    if (gamesGrid) {
        gamesGrid.innerHTML = "";
        GAMES.forEach((game) => {
            const card = document.createElement("article");
            card.className = "game-card";
            const modeLabel = game.mode === "equipe" ? "Mode Équipe" : "Mode Individuel → Équipe";
            card.innerHTML = `
                <span class="game-number">Défi ${game.id}</span>
                <div class="game-icon" aria-hidden="true">${game.icon}</div>
                <h2>${game.title}</h2>
                <p class="game-mode-caption">${modeLabel}</p>
                <button type="button" class="game-card-btn" data-game-id="${game.id}">
                    Jouer
                </button>
            `;
            gamesGrid.appendChild(card);
        });

        gamesGrid.addEventListener("click", (e) => {
            const btn = e.target.closest("[data-game-id]");
            if (!btn) return;
            const gameId = Number(btn.dataset.gameId);
            if (!Number.isFinite(gameId)) return;
            window.location.href = `defi.html?id=${encodeURIComponent(gameId)}`;
        });
    }

    /* =========================================
       PAGE DÉFI INDIVIDUEL (defi.html)
    ========================================= */
    if (challengePage) {
        const params = new URLSearchParams(window.location.search);
        const gameId = Number(params.get("id")) || 1;
        const game = GAMES.find((g) => g.id === gameId) || GAMES[0];

        const badge = document.getElementById("challengeBadge");
        const modeBadge = document.getElementById("challengeModeBadge");
        const icon = document.getElementById("challengeIcon");
        const title = document.getElementById("challengeTitle");
        const summary = document.getElementById("challengeSummary");
        const rulesList = document.getElementById("challengeRulesList");
        const scoringBox = document.getElementById("scoringRulesBox");
        const scoringHint = document.getElementById("scoringHint");
        const scoringControls = document.getElementById("challengeScoringControls");
        const timerDisplay = document.getElementById("timerDisplay");
        const timerToggleBtn = document.getElementById("timerToggleBtn");
        const timerResetBtn = document.getElementById("timerResetBtn");
        const resetScoresBtn = document.getElementById("resetScoresBtn");

        document.title = `Défi ${game.id} – ${game.title}`;
        if (badge) badge.textContent = `Défi ${game.id}`;
        if (modeBadge) {
            modeBadge.textContent = game.mode === "equipe" ? "Mode Équipe" : "Mode Individuel (points → Équipe)";
        }
        if (icon) icon.textContent = game.icon;
        if (title) title.textContent = game.title;
        if (summary) summary.textContent = game.summary;
        if (scoringBox) scoringBox.textContent = `Barème : ${game.scoringLabel}`;
        if (scoringHint) {
            scoringHint.textContent =
                game.mode === "individuel"
                    ? "Mode individuel : sélectionnez le joueur, les points sont enregistrés en secret sur son équipe."
                    : "Mode équipe : validez l'équipe gagnante, les points sont enregistrés en secret pour le podium.";
        }

        if (rulesList) {
            rulesList.innerHTML = "";
            game.rules.forEach((rule) => {
                const li = document.createElement("li");
                li.textContent = rule;
                rulesList.appendChild(li);
            });
        }

        let remainingSec = game.durationSec || 60;
        let intervalId = null;

        const formatTime = (sec) => {
            const m = String(Math.floor(sec / 60)).padStart(2, "0");
            const s = String(sec % 60).padStart(2, "0");
            return `${m}:${s}`;
        };

        const renderTimer = () => {
            if (timerDisplay) timerDisplay.textContent = formatTime(remainingSec);
            if (timerToggleBtn) {
                const label = timerToggleBtn.querySelector(".start-label");
                if (label) label.textContent = intervalId ? "Pause" : "Démarrer";
            }
        };

        renderTimer();

        if (timerToggleBtn) {
            timerToggleBtn.addEventListener("click", () => {
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                    renderTimer();
                    return;
                }
                if (remainingSec <= 0) remainingSec = game.durationSec || 60;
                intervalId = setInterval(() => {
                    remainingSec -= 1;
                    if (remainingSec <= 0) {
                        remainingSec = 0;
                        clearInterval(intervalId);
                        intervalId = null;
                    }
                    renderTimer();
                }, 1000);
                renderTimer();
            });
        }

        if (timerResetBtn) {
            timerResetBtn.addEventListener("click", () => {
                if (intervalId) {
                    clearInterval(intervalId);
                    intervalId = null;
                }
                remainingSec = game.durationSec || 60;
                renderTimer();
            });
        }

        const renderScoringControls = () => {
            if (!scoringControls) return;
            const teams = readTeams();

            if (!teams.length) {
                scoringControls.innerHTML = `<p class="scoreboard-empty">Aucun groupe enregistré. Allez dans Équipes pour créer vos groupes.</p>`;
                return;
            }

            const participantOptions = teams
                .flatMap((t) =>
                    getTeamMembers(t).map(
                        (member) => `<option value="${t.id}|${member}">${member} (${t.name})</option>`
                    )
                )
                .join("");

            const teamOptions = teams
                .map((t) => `<option value="${t.id}">${t.name}</option>`)
                .join("");

            if (game.scoringType === "podium") {
                scoringControls.innerHTML = `
                    <div class="podium-grid">
                        <div class="podium-slot">
                            <label for="podium1">🥇 1er (+3 pts)</label>
                            <select id="podium1">${participantOptions}</select>
                        </div>
                        <div class="podium-slot">
                            <label for="podium2">🥈 2e (+2 pts)</label>
                            <select id="podium2">${participantOptions}</select>
                        </div>
                        <div class="podium-slot">
                            <label for="podium3">🥉 3e (+1 pt)</label>
                            <select id="podium3">${participantOptions}</select>
                        </div>
                    </div>
                    <button type="button" class="start-button timer-btn" id="applyPodiumBtn">
                        <span class="start-play" aria-hidden="true">✓</span>
                        <span class="start-label">Valider le podium (3 / 2 / 1 pts)</span>
                    </button>
                    <div class="scoring-feedback" id="scoringFeedback" hidden></div>
                `;

                document.getElementById("applyPodiumBtn")?.addEventListener("click", () => {
                    const slots = [
                        { id: "podium1", pts: 3, rank: "1er" },
                        { id: "podium2", pts: 2, rank: "2e" },
                        { id: "podium3", pts: 1, rank: "3e" }
                    ];
                    const messages = [];
                    slots.forEach((s) => {
                        const raw = document.getElementById(s.id)?.value || "";
                        const [teamId, playerName] = raw.split("|");
                        const updated = awardPointsToTeam(teamId, s.pts, game.title, `${s.rank} : ${playerName}`);
                        if (updated) messages.push(`${s.rank} ${playerName} → ${updated.name} (+${s.pts})`);
                    });
                    const fb = document.getElementById("scoringFeedback");
                    if (fb) {
                        fb.hidden = false;
                        fb.textContent = `Enregistré en secret : ${messages.join(" • ")}`;
                    }
                });
                return;
            }

            if (game.scoringType === "per_person_1") {
                const cards = teams
                    .flatMap((t) =>
                        getTeamMembers(t).map(
                            (member) => `
                                <div class="award-card">
                                    <div>
                                        <strong>${member}</strong>
                                        <span>Équipe : ${t.name}</span>
                                    </div>
                                    <button type="button" class="award-btn" data-team-id="${t.id}" data-player="${member}" data-pts="1">
                                        +1 pt
                                    </button>
                                </div>
                            `
                        )
                    )
                    .join("");

                scoringControls.innerHTML = `
                    <div class="award-grid">${cards}</div>
                    <div class="scoring-feedback" id="scoringFeedback" hidden></div>
                `;

                scoringControls.addEventListener("click", (e) => {
                    const btn = e.target.closest(".award-btn");
                    if (!btn) return;
                    const teamId = btn.dataset.teamId;
                    const player = btn.dataset.player;
                    const pts = Number(btn.dataset.pts) || 1;
                    const updated = awardPointsToTeam(teamId, pts, game.title, `Objet validé : ${player}`);
                    const fb = document.getElementById("scoringFeedback");
                    if (fb && updated) {
                        fb.hidden = false;
                        fb.textContent = `+${pts} pt enregistré en secret pour ${updated.name} (${player})`;
                    }
                });
                return;
            }

            const pts = game.scoringType === "winner_5" ? 5 : 4;
            const useParticipants = game.mode === "individuel";
            const options = useParticipants ? participantOptions : teamOptions;

            scoringControls.innerHTML = `
                <div class="podium-grid">
                    <div class="podium-slot">
                        <label for="winnerSelect">${useParticipants ? "Gagnant (+ " + pts + " pts → équipe)" : "Équipe gagnante (+ " + pts + " pts)"}</label>
                        <select id="winnerSelect">${options}</select>
                    </div>
                </div>
                <button type="button" class="start-button timer-btn" id="applyWinnerBtn">
                    <span class="start-play" aria-hidden="true">✓</span>
                    <span class="start-label">Attribuer +${pts} points</span>
                </button>
                <div class="scoring-feedback" id="scoringFeedback" hidden></div>
            `;

            document.getElementById("applyWinnerBtn")?.addEventListener("click", () => {
                const raw = document.getElementById("winnerSelect")?.value || "";
                const [teamId, playerName] = raw.split("|");
                const detail = playerName ? `Gagnant : ${playerName}` : "Victoire équipe";
                const updated = awardPointsToTeam(teamId, pts, game.title, detail);
                const fb = document.getElementById("scoringFeedback");
                if (fb && updated) {
                    fb.hidden = false;
                    fb.textContent = `+${pts} points enregistrés en secret pour ${updated.name} (${detail})`;
                }
            });
        };

        renderScoringControls();

        if (resetScoresBtn) {
            resetScoresBtn.addEventListener("click", () => {
                const reset = readTeams().map((t) => ({ ...t, score: 0 }));
                writeTeams(reset);
                resetHistory();
                renderScoringControls();
            });
        }
    }

    /* =========================================
       CÉRÉMONIE PODIUM KAHOOT ANIMÉE (podium.html)
    ========================================= */
    if (podiumPage) {
        const startCeremonyBtn = document.getElementById("startCeremonyBtn");
        const replayCeremonyBtn = document.getElementById("replayCeremonyBtn");
        const skipCeremonyBtn = document.getElementById("skipCeremonyBtn");
        const spotlight = document.getElementById("kahootSpotlight");
        const stageCard = document.querySelector(".podium-stage-card");
        const fullRankingSection = document.getElementById("fullRankingSection");
        const podiumTableWrap = document.getElementById("podiumTableWrap");
        const podiumHistoryWrap = document.getElementById("podiumHistoryWrap");
        const confettiLayer = document.getElementById("confettiLayer");

        const teams = readTeams();
        const sorted = [...teams].sort((a, b) => (b.score || 0) - (a.score || 0));

        const slots = {
            1: document.getElementById("podiumSlot1"),
            2: document.getElementById("podiumSlot2"),
            3: document.getElementById("podiumSlot3")
        };

        const hideSlotContent = (rank) => {
            const col = slots[rank];
            if (!col) return;
            const card = col.querySelector(".podium-team-card");
            if (!card) return;
            card.querySelector(".podium-team-name").textContent = "???";
            card.querySelector(".podium-members").textContent = "En attente";
            card.querySelector(".podium-score").textContent = "— pts";
        };

        const fillSlot = (rank, team) => {
            const col = slots[rank];
            if (!col) return;
            const card = col.querySelector(".podium-team-card");
            if (!card) return;

            if (!team) {
                card.querySelector(".podium-team-name").textContent = "—";
                card.querySelector(".podium-members").textContent = "Aucune équipe";
                card.querySelector(".podium-score").textContent = "0 pts";
                return;
            }

            card.querySelector(".podium-team-name").textContent = team.name;
            card.querySelector(".podium-members").textContent = getTeamMembers(team).join(" & ");
            card.querySelector(".podium-score").textContent = `${team.score || 0} pts`;
        };

        let ceremonyTimers = [];
        let isRunning = false;

        const clearCeremonyTimers = () => {
            ceremonyTimers.forEach((id) => clearTimeout(id));
            ceremonyTimers = [];
            isRunning = false;
            if (startCeremonyBtn) startCeremonyBtn.disabled = false;
        };

        const launchConfetti = (count = 110) => {
            if (!confettiLayer) return;
            confettiLayer.innerHTML = "";
            const colors = ["#ffd54f", "#4df06b", "#ff3b30", "#ffffff", "#ff9800"];
            for (let i = 0; i < count; i++) {
                const piece = document.createElement("div");
                piece.className = "confetti-piece";
                piece.style.left = `${Math.random() * 100}%`;
                piece.style.background = colors[i % colors.length];
                piece.style.width = `${8 + Math.random() * 8}px`;
                piece.style.height = `${12 + Math.random() * 14}px`;
                piece.style.animationDuration = `${2.4 + Math.random() * 2.6}s`;
                piece.style.animationDelay = `${Math.random() * 0.9}s`;
                confettiLayer.appendChild(piece);
            }
        };

        const renderFullTable = () => {
            if (!fullRankingSection || !podiumTableWrap) return;
            fullRankingSection.hidden = false;
            const topScore = sorted[0]?.score || 0;

            podiumTableWrap.innerHTML = `
                <table class="standings-table">
                    <thead>
                        <tr>
                            <th>Rang</th>
                            <th>Équipe</th>
                            <th>Participants</th>
                            <th>Score total</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${sorted
                            .map((team, idx) => {
                                const isLeader = (team.score || 0) === topScore && topScore > 0;
                                return `
                                    <tr class="${isLeader ? "is-leader" : ""}">
                                        <td>#${idx + 1}</td>
                                        <td><strong>${team.name}</strong></td>
                                        <td>${getTeamMembers(team).join(" &amp; ")}</td>
                                        <td><strong>${team.score || 0} pts</strong></td>
                                    </tr>
                                `;
                            })
                            .join("")}
                    </tbody>
                </table>
            `;

            if (podiumHistoryWrap) {
                const history = readHistory();
                if (!history.length) {
                    podiumHistoryWrap.innerHTML = "";
                } else {
                    const pills = history
                        .map(
                            (h) =>
                                `<li class="history-pill">${h.teamName} — ${h.gameTitle} : <strong>+${h.points} pts</strong>${h.detail ? ` (${h.detail})` : ""}</li>`
                        )
                        .join("");
                    podiumHistoryWrap.innerHTML = `<strong>Détail des points de la soirée :</strong><ul class="history-list">${pills}</ul>`;
                }
            }
        };

        const setActiveStep = (rank) => {
            [1, 2, 3].forEach((r) => {
                slots[r]?.classList.toggle("is-active-step", r === rank);
            });
        };

        const revealRank = (rank) => {
            fillSlot(rank, sorted[rank - 1]);
            const col = slots[rank];
            if (!col) return;
            const card = col.querySelector(".podium-team-card");
            if (card) {
                card.classList.remove("is-hidden");
                card.classList.add("is-revealed");
            }
            setActiveStep(rank);

            if (rank === 3) {
                const t3 = sorted[2];
                if (spotlight) {
                    spotlight.classList.remove("is-champion");
                    spotlight.innerHTML = t3
                        ? `🥉 3e place : <strong>${t3.name}</strong> avec <strong>${t3.score || 0} pts</strong> !`
                        : "🥉 3e place révélée !";
                }
            } else if (rank === 2) {
                const t2 = sorted[1];
                if (spotlight) {
                    spotlight.classList.remove("is-champion");
                    spotlight.innerHTML = t2
                        ? `🥈 2e place : <strong>${t2.name}</strong> avec <strong>${t2.score || 0} pts</strong> !`
                        : "🥈 2e place révélée !";
                }
            } else if (rank === 1) {
                const t1 = sorted[0];
                col.querySelector(".podium-crown")?.classList.add("is-visible");
                stageCard?.classList.add("is-celebrating");
                launchConfetti(130);
                renderFullTable();
                if (spotlight) {
                    spotlight.classList.add("is-champion");
                    spotlight.innerHTML = t1
                        ? `👑 CHAMPION DE NOËL : <strong>${t1.name}</strong> (${getTeamMembers(t1).join(" & ")}) avec <strong>${t1.score || 0} pts</strong> !`
                        : "👑 CHAMPION DE NOËL !";
                }
            }
        };

        const resetCeremony = () => {
            clearCeremonyTimers();
            [1, 2, 3].forEach((r) => {
                const col = slots[r];
                col?.classList.remove("is-active-step");
                const card = col?.querySelector(".podium-team-card");
                card?.classList.add("is-hidden");
                card?.classList.remove("is-revealed");
                hideSlotContent(r);
            });
            slots[1]?.querySelector(".podium-crown")?.classList.remove("is-visible");
            stageCard?.classList.remove("is-celebrating");
            spotlight?.classList.remove("is-champion");
            if (fullRankingSection) fullRankingSection.hidden = true;
            if (confettiLayer) confettiLayer.innerHTML = "";
            if (spotlight) {
                spotlight.innerHTML =
                    sorted.length > 0
                        ? "Prêt pour la remise des prix ! Cliquez sur <strong>Lancer la cérémonie</strong>."
                        : "Aucune équipe enregistrée. Ajoutez vos équipes dans <strong>Équipes</strong>.";
            }
        };

        const runCeremony = () => {
            if (!sorted.length || isRunning) return;
            resetCeremony();
            isRunning = true;
            if (startCeremonyBtn) startCeremonyBtn.disabled = true;

            if (spotlight) {
                spotlight.innerHTML = "🥁 Roulement de tambour... préparation de la <strong>3e place</strong> !";
            }

            ceremonyTimers.push(setTimeout(() => revealRank(3), 1200));
            ceremonyTimers.push(
                setTimeout(() => {
                    if (spotlight) {
                        spotlight.innerHTML = "✨ Suspense... découverte de la <strong>2e place</strong> !";
                    }
                }, 3100)
            );
            ceremonyTimers.push(setTimeout(() => revealRank(2), 4200));
            ceremonyTimers.push(
                setTimeout(() => {
                    if (spotlight) {
                        spotlight.innerHTML = "🎄 Grand final... qui est le <strong>Champion de Noël</strong> ?";
                    }
                }, 6100)
            );
            ceremonyTimers.push(
                setTimeout(() => {
                    revealRank(1);
                    isRunning = false;
                    if (startCeremonyBtn) startCeremonyBtn.disabled = false;
                }, 7200)
            );
        };

        startCeremonyBtn?.addEventListener("click", runCeremony);
        replayCeremonyBtn?.addEventListener("click", runCeremony);
        skipCeremonyBtn?.addEventListener("click", () => {
            clearCeremonyTimers();
            revealRank(3);
            revealRank(2);
            revealRank(1);
        });

        resetCeremony();
    }
});