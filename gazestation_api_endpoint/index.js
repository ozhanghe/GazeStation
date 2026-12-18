require("dotenv").config();
const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");

const PORT = 3001;
if (!process.env.ANTHROPIC_API_KEY) throw new Error("Missing ANTHROPIC_API_KEY");
const API_KEY = process.env.ANTHROPIC_API_KEY;
const client = new Anthropic({apiKey: API_KEY});

const app = express();
const cors = require("cors");
const rate_limit = require("express-rate-limit");

app.use(cors({origin: (process.env.ALLOWED_ORIGINS || "http://localhost:8080").split(",")}));
app.use(express.json({limit: "1mb"}));
app.use("/rewrite", rate_limit({windowMs: 15*60*1000, limit: 20}));
app.post("/rewrite", async (req, res) => {
    try
    {
        let data = req.body ?? {};
        if (typeof data.code !== "string" || typeof data.groundTruth !== "string")
        {
            return res.status(400).json({error: "code and groundTruth must be strings"});
        }
        let msg = await client.messages.create({
            model: "claude-sonnet-4-5",
            max_tokens: 4096,
            system: "You are a code-rewriting tool. Return only the rewritten code, no markdown.",
            messages: [
                {
                    role: "user",
                    content: `Ground truth data per plugin for reference: \`\`\`${data.groundTruth}\`\`\`. Add clear comments to this code and beautify it without changing its logic:\n\n${data.code}`,
                },
            ]
        });
        res.json({code: msg.content[0].text.replace(/```(?:[\w-]*)\n([\s\S]*?)\n```/g, "$1").trim()});
    }
    catch(err)
    {
        console.error(err);
        res.status(500).json({error: "Failed"});
    }
});

app.listen(PORT, () => {
    console.log(`Started on port ${PORT}`);
});