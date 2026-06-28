// ------------------ WORD CHECK ------------------
async function checkWord() {
    const word = document.getElementById("word").value.trim();

    const status = document.getElementById("status");
    const list = document.getElementById("suggestions");

    // Clear previous results
    status.innerHTML = "";
    list.innerHTML = "";

    if (!word) return;

    const res = await fetch("http://localhost:5000/check", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ word })
    });

    const data = await res.json();

    if (data.correct) {
        status.innerHTML = "✔ Correct word";
        status.style.color = "green";
    } else {
        status.innerHTML = "❌ Incorrect word";
        status.style.color = "red";

        data.suggestions.forEach(s => {
            let li = document.createElement("li");
            li.textContent = `${s.word} (distance: ${s.distance})`;
            list.appendChild(li);
        });
    }
}

// ------------------ AUTO CHECK ------------------
function autoCheck() {
    const word = document.getElementById("word").value;
    if (word.length > 2) {
        checkWord();
    }
}

// ------------------ SENTENCE CHECK ------------------
async function checkSentence() {
    const text = document.getElementById("sentence").value.trim();

    const resultBox = document.getElementById("sentenceResult");
    const status = document.getElementById("sentenceStatus");

    resultBox.innerHTML = "";
    status.innerHTML = "";

    if (!text) return;

    const res = await fetch("http://localhost:5000/check-sentence", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ text })
    });

    const data = await res.json();

    let isCorrect = true;
    let mistakes = "";

    data.forEach(item => {
        if (!item.correct) {
            isCorrect = false;
            mistakes += `• ${item.word} → ${item.suggestion}<br>`;
        }
    });

    if (isCorrect) {
        status.innerHTML = "✔ Sentence is correct";
        status.style.color = "green";

        resultBox.innerHTML = `<span style="color:green">${text}</span>`;
    } else {
        status.innerHTML = "❌ Sentence has mistakes";
        status.style.color = "red";

        resultBox.innerHTML = `
            <div style="color:red; text-align:left;">
                <strong>Mistakes found:</strong><br><br>
                ${mistakes}
            </div>
        `;
    }
}

// ------------------ ADD WORD ------------------
async function addWord() {
    const word = document.getElementById("newWord").value.trim();

    if (!word) {
        alert("Enter a word");
        return;
    }

    await fetch("http://localhost:5000/add-word", {
        method: "POST",
        headers: {"Content-Type": "application/json"},
        body: JSON.stringify({ word })
    });

    alert("Word added successfully!");

    document.getElementById("newWord").value = "";
}