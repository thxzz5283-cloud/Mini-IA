import express from "express";
import OpenAI from "openai";

const app = express();
const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

app.use(express.json());

app.get("/", (req, res) => {
  res.send(`
    <html lang="pt-BR">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Mimi IA</title>
    <body style="font-family:Arial;background:#ffffff;color:#111827;padding:20px">
      <div style="position:fixed;bottom:0;left:0;width:100%;background:white;padding:12px;box-sizing:border-box;display:flex;gap:8px;align-items:center">
      <div id="chat"></div>
      <input id="msg" placeholder="Pergunte alguma coisa..." style="width:75%;padding:14px;border:1px solid #ddd;border-radius:20px">
      <button onclick="enviar()" style="padding:14px;background:#111827;color:white;border:0;border-radius:20px">Enviar</button>
      </div>
      <script>
        async function enviar() {
          const campo = document.getElementById("msg");
          const mensagem = campo.value.trim();
          if (!mensagem) return;
          const chat = document.getElementById("chat");
          chat.innerHTML += "<p><b>Você:</b> " + mensagem + "</p>";
          campo.value = "";
          try {
            const r = await fetch("/api/chat", {
              method: "POST",
              headers: {"Content-Type":"application/json"},
              body: JSON.stringify({message: mensagem})
            });
            const d = await r.json();
            chat.innerHTML += "<p><b>Mimi:</b> " +
              (d.reply || d.error) + "</p>";
          } catch {
            chat.innerHTML += "<p>Não consegui conectar agora.</p>";
          }
        }
      </script>
    </body>
    </html>
  `);
});

app.post("/api/chat", async (req, res) => {
  try {
    const mensagem = req.body.message;
    if (!mensagem) {
      return res.status(400).json({error:"Digite uma mensagem."});
    }

    const resposta = await client.responses.create({
      model: "gpt-6-luna",
      instructions: "Você é a Mini IA, uma assistente muito inteligente, simpática e prestativa. Responda em português brasileiro, explique com clareza, dê dicas úteis e ajude as pessoas.",
      input: mensagem
    });
    res.json({reply: resposta.output_text});
  } catch (erro) {
    console.error(erro);
    res.status(500).json({error:"Não consegui responder agora."});
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, "0.0.0.0");
