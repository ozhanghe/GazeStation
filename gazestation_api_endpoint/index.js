require("dotenv").config();
const express = require("express");
const Anthropic = require("@anthropic-ai/sdk");

const PORT = 3001;
const API_KEY = process.env.ANTHROPIC_API_KEY;
const client = new Anthropic({apiKey: API_KEY});

const app = express();
const cors = require("cors");
app.use(cors());
app.use(express.json({limit: "10mb"}));
app.post("/rewrite", async (req, res) => {
    try
    {
        let data = req.body;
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